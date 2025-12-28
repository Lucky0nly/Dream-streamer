# 02. Project Folder Structure

This project follows a monorepo-style structure given the tight integration between backend and workers, with clear separation for frontend clients and infrastructure.

## Root Directory
```text
Dream-Stream/
├── .github/                   # GitHub Actions CI/CD workflows
├── docs/                      # Architectural documentation (this folder)
├── backend/                   # Python FastAPI Backend + Celery Workers
├── frontend/                  # React Web Application
├── mobile/                    # Flutter Mobile Application
├── infra/                     # Infrastructure configuration (K8s, Docker, Terraform)
├── scripts/                   # Devops/Utility scripts
├── .gitignore
├── README.md
└── docker-compose.yml         # Local development orchestration
```

## Backend (backend/)
```text
backend/
├── app/
│   ├── api/
│   │   ├── v1/
│   │   │   ├── endpoints/     # Routers (auth, dreams, feed, mindmap)
│   │   │   └── api.py         # Router aggregator
│   │   └── deps.py            # Dependencies (auth, db session)
│   ├── core/
│   │   ├── config.py          # Env settings (Pydantic)
│   │   ├── security.py        # JWT & Password hashing
│   │   └── celery_app.py      # Celery app initialization
│   ├── db/
│   │   ├── base.py            # SQLAlchemy Base
│   │   ├── session.py         # DB Engine & SessionLocal
│   │   └── init_db.py         # Initial data seeding
│   ├── models/                # SQLAlchemy Models (User, Dream, Job)
│   ├── schemas/               # Pydantic Schemas (Request/Response)
│   ├── services/              # Business logic (DreamService, AuthService)
│   ├── worker/
│   │   ├── tasks.py           # Celery task definitions
│   │   └── pipelines/         # AI generation logic modules
│   └── main.py                # FastAPI entrypoint
├── tests/                     # Pytest tests
├── alembic/                   # Database migrations
├── alembic.ini
├── Dockerfile
├── requirements.txt
└── pyproject.toml
```

## Frontend Web (frontend/)
```text
frontend/
├── public/
├── src/
│   ├── assets/                # Images, fonts
│   ├── components/
│   │   ├── common/            # Buttons, Inputs, Modals
│   │   ├── features/          # DreamCard, MindMapGraph, VideoPlayer
│   │   └── layout/            # Navbar, Sidebar, Footer
│   ├── context/               # React Context (Auth, Theme)
│   ├── hooks/                 # Custom Hooks (useAuth, useDreams)
│   ├── pages/                 # Route components (Home, Login, CreateDream)
│   ├── services/              # API Client (Axios/TanStack Query)
│   ├── styles/                # Global styles, Tailwind config
│   ├── utils/                 # Helpers (date formatting, validators)
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
├── tailwind.config.js
├── vite.config.js
└── Dockerfile
```

## Mobile App (mobile/) - Flutter
```text
mobile/
├── android/
├── ios/
├── lib/
│   ├── core/
│   │   ├── constants/
│   │   ├── theme/
│   │   └── utils/
│   ├── data/
│   │   ├── models/            # Dart data models
│   │   ├── repositories/      # Data repositories
│   │   └── services/          # API services
│   ├── logic/                 # Cubits/Blocs/Providers
│   ├── presentation/
│   │   ├── router/            # Navigation config
│   │   ├── screens/           # Auth, Home, DreamDetail
│   │   └── widgets/           # Reusable widgets
│   └── main.dart
├── pubspec.yaml
└── README.md
```

## Infrastructure (infra/)
```text
infra/
├── k8s/                       # Kubernetes manifests
│   ├── base/
│   │   ├── deployment.yaml
│   │   ├── service.yaml
│   │   └── ingress.yaml
│   └── overlays/
│       ├── dev/
│       └── prod/
├── terraform/                 # AWS/GCP resource provisioning (Optional)
└── nginx/                     # Reverse proxy config (if non-K8s)
```
