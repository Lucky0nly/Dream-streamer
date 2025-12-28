@echo off
cd backend
set PYTHONPATH=%cd%
venv\Scripts\celery -A app.worker worker --loglevel=info --pool=solo
