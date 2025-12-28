import os
import psycopg

from dotenv import load_dotenv

load_dotenv(".env.local")
load_dotenv(".env")

# Get config from env or default
USER = os.getenv("POSTGRES_USER", "postgres")
PASSWORD = os.getenv("POSTGRES_PASSWORD", "password")
HOST = os.getenv("POSTGRES_SERVER", "localhost")
PORT = os.getenv("POSTGRES_PORT", "5432")

def init_db():
    print(f"Connecting to {HOST}:{PORT} as {USER} using psycopg...")
    try:
        # Connect to 'postgres' system db
        conn = psycopg.connect(
            user=USER, 
            password=PASSWORD, 
            host=HOST, 
            port=PORT, 
            dbname='postgres', 
            autocommit=True
        )
    except Exception as e:
        print(f"Could not connect to Postgres: {e}")
        return

    try:
        cur = conn.cursor()
        cur.execute("SELECT 1 FROM pg_database WHERE datname = 'dreamstream'")
        exists = cur.fetchone()
        
        if not exists:
            print("Creating database 'dreamstream'...")
            cur.execute('CREATE DATABASE dreamstream')
            print("Database created successfully.")
        else:
            print("Database 'dreamstream' already exists.")
            
        cur.close()
    except Exception as e:
        print(f"Error creating database: {e}")
    finally:
        conn.close()

if __name__ == "__main__":
    init_db()
