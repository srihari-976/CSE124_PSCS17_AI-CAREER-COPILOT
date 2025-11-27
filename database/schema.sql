-- JobSphere Database Schema
CREATE DATABASE jobsphere;

\c jobsphere;

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Jobs table
CREATE TABLE jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source VARCHAR(100) NOT NULL,
    source_url TEXT,
    apply_link TEXT,
    title VARCHAR(500) NOT NULL,
    organization VARCHAR(300),
    state VARCHAR(100),
    district VARCHAR(100),
    category VARCHAR(100),
    qualification_level VARCHAR(50),
    qualification_text TEXT,
    requirements_text TEXT,
    requirements_inferred TEXT,
    inferred_flag BOOLEAN DEFAULT FALSE,
    vacancies INTEGER,
    deadline DATE,
    notification_pdf VARCHAR(500),
    raw_text TEXT,
    fingerprint VARCHAR(64) UNIQUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- User bookmarks
CREATE TABLE bookmarks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    job_id UUID REFERENCES jobs(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(user_id, job_id)
);

-- Job applications tracking
CREATE TABLE applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    job_id UUID REFERENCES jobs(id) ON DELETE CASCADE,
    status VARCHAR(50) DEFAULT 'applied',
    applied_at TIMESTAMP DEFAULT NOW(),
    notes TEXT
);

-- Indexes for performance
CREATE INDEX idx_jobs_state ON jobs(state);
CREATE INDEX idx_jobs_qualification ON jobs(qualification_level);
CREATE INDEX idx_jobs_deadline ON jobs(deadline);
CREATE INDEX idx_jobs_created ON jobs(created_at);
CREATE INDEX idx_bookmarks_user ON bookmarks(user_id);
CREATE INDEX idx_applications_user ON applications(user_id);