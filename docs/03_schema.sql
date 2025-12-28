-- 03_schema.sql
-- Database Schema for Dream-Stream
-- Requirements: PostgreSQL 15+, pgvector extension

-- Enable vector extension
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Users Table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE,
    is_superuser BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Refresh Tokens (Rotation)
CREATE TABLE refresh_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    revoked BOOLEAN DEFAULT FALSE
);

CREATE INDEX idx_refresh_tokens_user ON refresh_tokens(user_id);
CREATE INDEX idx_refresh_tokens_token ON refresh_tokens(token_hash);

-- 3. Dreams Table
CREATE TABLE dreams (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Content
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,         -- The detailed dream text
    mood VARCHAR(50),                  -- e.g., 'scary', 'happy', 'weird'
    tags JSONB DEFAULT '[]'::JSONB,    -- e.g., ["flying", "water"]
    
    -- Media (URLs to S3)
    audio_url TEXT,
    video_url TEXT,
    thumbnail_url TEXT,
    preview_gif_url TEXT,
    
    -- Metadata
    is_public BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_dreams_user ON dreams(user_id);
CREATE INDEX idx_dreams_tags ON dreams USING GIN (tags);

-- 4. Video Generation Jobs
CREATE TYPE job_status AS ENUM ('pending', 'processing', 'completed', 'failed');

CREATE TABLE video_jobs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    dream_id UUID NOT NULL REFERENCES dreams(id) ON DELETE CASCADE,
    
    status job_status DEFAULT 'pending',
    attempts INT DEFAULT 0,
    max_attempts INT DEFAULT 3,
    
    -- Execution details
    worker_id VARCHAR(100),
    error_message TEXT,
    started_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_jobs_status ON video_jobs(status);
CREATE INDEX idx_jobs_dream ON video_jobs(dream_id);

-- 5. Embeddings (Mind Map)
-- Stores vector representations of dream descriptions
CREATE TABLE embeddings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    dream_id UUID NOT NULL REFERENCES dreams(id) ON DELETE CASCADE,
    
    -- OpenAI text-embedding-ada-002 is 1536 dimensions
    -- Adjust dimension based on selected model (e.g. 768 for SBERT)
    embedding vector(1536),
    model_version VARCHAR(50) DEFAULT 'text-embedding-ada-002',
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- HNSW Index for fast similarity search
CREATE INDEX idx_embeddings_vector ON embeddings USING hnsw (embedding vector_cosine_ops);
CREATE INDEX idx_embeddings_dream ON embeddings(dream_id);

-- 6. Share Links
CREATE TABLE share_links (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    dream_id UUID NOT NULL REFERENCES dreams(id) ON DELETE CASCADE,
    
    slug VARCHAR(50) UNIQUE NOT NULL,  -- Short code for URL
    views INT DEFAULT 0,
    expires_at TIMESTAMP WITH TIME ZONE, -- Optional expiration
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_share_slug ON share_links(slug);

-- Triggers for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_modtime BEFORE UPDATE ON users FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_dreams_modtime BEFORE UPDATE ON dreams FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_jobs_modtime BEFORE UPDATE ON video_jobs FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
