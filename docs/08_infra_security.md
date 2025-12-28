# 08. Infrastructure & Security

## 1. Containerization (Docker)

### 1.1 Backend Dockerfile
```dockerfile
# backend/Dockerfile
FROM python:3.11-slim

WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE 1
ENV PYTHONUNBUFFERED 1

# System dependencies for opencv/ffmpeg
RUN apt-get update && apt-get install -y \
    ffmpeg libsm6 libxext6 \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Run as non-root
RUN adduser --disabled-password --gecos '' appuser
USER appuser

EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### 1.2 Frontend Dockerfile
```dockerfile
# frontend/Dockerfile
# Stage 1: Build
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Serve
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

## 2. Orchestration (Kubernetes)

### 2.1 Backend Deployment
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: dream-stream-backend
spec:
  replicas: 2
  selector:
    matchLabels:
      app: backend
  template:
    metadata:
      labels:
        app: backend
    spec:
      containers:
      - name: backend
        image: gcr.io/project/backend:latest
        envFrom:
        - secretRef:
            name: backend-secrets
        resources:
          limits:
            memory: "512Mi"
            cpu: "500m"
```

## 3. CI/CD (GitHub Actions)

### 3.1 Pipeline Steps
1.  **Checkout Code**.
2.  **Lint & Test**: Run `black`, `flake8`, and `pytest`.
3.  **Build Docker Images**: Build backend and worker images.
4.  **Push to Registry**: Push to ECR/GCR/DockerHub.
5.  **Deploy**: Update K8s manifest (Helmsman/kubectl) or Cloud Run revision.

## 4. Security Requirements

### 4.1 Authentication & Authz
*   **JWT**: Short-lived access tokens (15 min).
*   **Refresh Tokens**: Rotation enabled (invalidate used tokens).
*   **Scopes**: `user` vs `admin`.

### 4.2 Data Protection
*   **Encryption at Rest**: S3 implementation (SSE-S3), Postgres disk encryption.
*   **Encryption in Transit**: TLS 1.3 for all APIs.
*   **Secrets**: Use HashiCorp Vault or K8s Secrets (managed by SOPS/SealedSecrets).

### 4.3 App Security
*   **Rate Limiting**: Redis-backed limiter (e.g., 100 requests/min per IP) via `slowapi`.
*   **Input Validation**: Strict Pydantic models.
*   **Presigned URLs**: Users upload audio directly to S3 via signed URLs to key server load off.
