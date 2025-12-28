# 01. Architecture Overview

## 1. High-Level System Design

Dream-Stream is a full-stack AI application designed to transform user dream journals into visual loops using Generative AI. The system is built on a microservices-inspired architecture but deployed as a modular monolith for simplicity in the MVP phase, scalable to microservices.

### Core Components
1.  **Client Layer**:
    -   **Web App**: React (Vite) Single Page Application.
    -   **Mobile App**: Flutter (iOS/Android).
2.  **API Gateway / Backend**:
    -   **FastAPI** server handling generic REST endpoints, auth, and business logic.
3.  **Asynchronous Worker Layer**:
    -   **Celery** workers consuming tasks from **Redis**.
    -   Responsible for heavy lifting: AI Video generation, Image processing, Embedding generation.
4.  **Data Persistence**:
    -   **PostgreSQL**: Primary relational DB (Users, Dreams, Jobs).
    -   **pgvector**: Extension for vector similarity search (Mind Map, Recommendations).
    -   **S3 Compatible Storage**: Object storage for generated videos, thumbnails, and audio assets.
5.  **AI Services**:
    -   External APIs (Stability AI, OpenAI) or self-hosted models for video/text generation.

## 2. Architecture Diagram

```mermaid
graph TD
    subgraph Client Layer
        Web[React Web App]
        Mobile[Flutter Mobile App]
    end

    subgraph Load Balancer / Ingress
        NGINX[NGINX / Cloud Load Balancer]
    end

    subgraph Backend Services
        API[FastAPI Backend]
        Auth[Auth Service (JWT)]
    end

    subgraph Async Workers
        Redis[(Redis Queue)]
        Worker[Celery Worker Cluster]
    end

    subgraph Data Store
        DB[(PostgreSQL + pgvector)]
        S3[S3 Object Storage]
    end

    subgraph AI Providers
        SVD[Stable Video Diffusion API]
        LLM[OpenAI / HF (Text Embeddings)]
    end

    %% Flows
    Web --> NGINX
    Mobile --> NGINX
    NGINX --> API
    API --> Auth
    API --> DB
    API --> Redis
    
    Redis --> Worker
    Worker --> SVD
    Worker --> LLM
    Worker --> S3
    Worker --> DB
    
    API -.-> S3 : Presigned URLs
```

## 3. Data Flow

### 3.1. Dream Entry & Video Generation
1.  **User** submits dream text/audio via Client.
2.  **API** saves dream record to **PostgreSQL** (status: `pending`).
3.  **API** pushes `generate_video_task` to **Redis**.
4.  **Worker** picks up task:
    -   Generates optimizations/prompts using LLM.
    -   Calls **SVD API** to generate video.
    -   Downloads result, creates thumbnail/GIF.
    -   Uploads assets to **S3**.
    -   Updates **DB** record (status: `completed`, video_url).
5.  **Client** polls or receives notification of completion.

### 3.2. Mind Map & Discovery
1.  **Worker** computes text embeddings for the dream description (using OpenAI/HF models).
2.  **Worker** stores embedding vector in **PostgreSQL (pgvector)**.
3.  **Mind Map Endpoint**:
    -   Queries DB for similar vectors (cosine similarity).
    -   Constructs graph nodes/edges based on similarity threshold.
4.  **Feed Endpoint**:
    -   Ranks dreams based on freshness + vector relevance to user preferences.

## 4. Key Technology Decisions

| Component | Choice | Rationale |
| :--- | :--- | :--- |
| **Backend** | Python FastAPI | High performance, native async support, excellent ecosystem for AI/ML integration. |
| **Queue** | Celery + Redis | Proven stability for Python-based background task processing. |
| **Database** | PostgreSQL | Robust relational data + `pgvector` eliminates need for separate vector DB (like Pinecone) for MVP. |
| **Frontend** | React + Vite | Fast dev cycle, huge ecosystem. |
| **Mobile** | Flutter | Single codebase for iOS/Android, high performance rendering. |
| **Storage** | S3 (AWS/MinIO) | Standard for object storage, decoupled from compute. |
