from celery import Celery
from app.core.config import settings

# If running locally without docker networking, use localhost. 
# If inside docker, use 'redis'.
# We are running locally, so localhost is correct if port mapped.
# We need to make sure REDIS_URL is in config or hardcoded for now effectively.

# Helper to get broker url
def get_broker_url():
    # Use filesystem broker for local dev without Redis/SQLA support
    import os
    base_dir = os.getcwd()
    # broker_url needs absolute path usually
    return "filesystem://"

celery_app = Celery(
    "worker",
    broker=get_broker_url(),
    backend="db+" + settings.DATABASE_URL.replace("postgresql+asyncpg", "postgresql") # Use DB for results? Or RPC? 'db+' is required for result backend with SQLA
)

# Filesystem broker config
import os
base_path = os.getcwd().replace("\\", "/") # Ensure forward slashes for consistency
celery_app.conf.update(
    broker_transport_options={
        "data_folder_in": os.path.join(base_path, "broker", "out"),
        "data_folder_out": os.path.join(base_path, "broker", "out"),
        "data_folder_processed": os.path.join(base_path, "broker", "processed")
    },
    result_backend = "db+" + settings.DATABASE_URL.replace("postgresql+asyncpg", "postgresql")
)

celery_app.conf.task_always_eager = settings.CELERY_TASK_ALWAYS_EAGER

# celery_app.conf.task_routes = {
#     "app.tasks.generate_video_task": "main-queue",
# }
