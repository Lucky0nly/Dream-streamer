# 09. Product Roadmap

## Phase 1: MVP (Month 1-2)
**Goal**: Validated core loop (Log Dream -> Get Video).

### Features
*   [ ] User Auth (Register/Login).
*   [ ] Create Dream (Text only).
*   [ ] Video Generation (Basic prompt optimization, SVD integration).
*   [ ] Dream Detail View (Play video).
*   [ ] Basic Profile (List of own dreams).

### Infrastructure
*   [ ] Dockerized Backend/Worker.
*   [ ] Postgres + Redis setup.
*   [ ] S3 Bucket config.

## Phase 2: V1 - Discovery & Growth (Month 3-4)
**Goal**: Retention & community.

### Features
*   [ ] **Mind Map**: Vector embeddings + Graph visualization.
*   [ ] **Feed**: Global feed of public dreams.
*   [ ] **Audio**: Voice recording upload + transciption (Whisper).
*   [ ] **Mobile App**: Flutter Beta release (Android).

### Infrastructure
*   [ ] K8s Cluster setup (staging/prod).
*   [ ] Metrics (Prometheus + Grafana).

## Phase 3: V2 - Virality & Polish (Month 5+)
**Goal**: Sharing & Premium features.

### Features
*   [ ] **Social Sharing**: OG Image generation for simple link sharing.
*   [ ] **High-Res Video**: Upscaling option (Paid tier).
*   [ ] **Dream Analysis**: AI interpretation of symbols.
*   [ ] **Mobile App**: iOS release.
*   [ ] **Notifications**: Push notifs for "Video Ready".

## Technical Debt Backlog
*   [ ] Implement comprehensive unit/integration tests (cov > 80%).
*   [ ] Optimize Docker image sizes (multi-stage builds).
*   [ ] Set up ELK stack for centralized logging.
*   [ ] Load testing (Locust) for video generation queue.
