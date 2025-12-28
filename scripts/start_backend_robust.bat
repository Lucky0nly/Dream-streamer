cd backend
set PYTHONPATH=%CD%
venv\Scripts\python -m pip install -r requirements.txt
venv\Scripts\python init_db.py
venv\Scripts\alembic upgrade head
venv\Scripts\python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload --env-file .env.local
