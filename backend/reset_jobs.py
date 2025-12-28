
from sqlalchemy import create_engine, text
from app.core.config import settings

def reset_jobs():
    # Force sync driver
    url = settings.DATABASE_URL.replace("postgresql+asyncpg", "postgresql")
    engine = create_engine(url)
    with engine.connect() as conn:
        # Just delete the jobs, simpler!
        conn.execute(text("DELETE FROM video_jobs"))
        conn.commit()
    print("All video jobs deleted.")

if __name__ == "__main__":
    reset_jobs()
