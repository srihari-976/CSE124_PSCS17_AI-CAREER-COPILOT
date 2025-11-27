import sqlite3
import json
from datetime import datetime
import os

DB_NAME = "jobsphere.db"

def get_db_connection():
    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Jobs Table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS jobs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        organization TEXT,
        state TEXT,
        qualification_text TEXT,
        salary TEXT,
        apply_link TEXT,
        deadline DATE,
        posted_date DATE,
        job_type TEXT, -- 'government' or 'private'
        source TEXT,
        description TEXT,
        skills TEXT, -- JSON string
        match_score INTEGER DEFAULT 0,
        is_live BOOLEAN DEFAULT 1,
        unique_id TEXT UNIQUE -- To prevent duplicates (e.g., title + org)
    )
    ''')
    
    # Users Table (Simple for now)
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        full_name TEXT,
        password_hash TEXT,
        preferences TEXT, -- JSON string
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    ''')

    # Analytics Table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS analytics (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        metric_name TEXT UNIQUE,
        value INTEGER DEFAULT 0,
        last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    ''')
    
    # Initialize some analytics if empty
    cursor.execute("INSERT OR IGNORE INTO analytics (metric_name, value) VALUES ('total_views', 0)")
    cursor.execute("INSERT OR IGNORE INTO analytics (metric_name, value) VALUES ('total_applications', 0)")

    conn.commit()
    conn.close()
    print(f"Database {DB_NAME} initialized successfully.")

def save_job(job_data):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    unique_id = f"{job_data.get('title')}-{job_data.get('organization')}"
    
    try:
        cursor.execute('''
        INSERT INTO jobs (
            title, organization, state, qualification_text, salary, 
            apply_link, deadline, posted_date, job_type, source, 
            description, skills, unique_id
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(unique_id) DO UPDATE SET
            deadline=excluded.deadline,
            salary=excluded.salary,
            is_live=1
        ''', (
            job_data.get('title'),
            job_data.get('organization'),
            job_data.get('state'),
            job_data.get('qualification_text'),
            job_data.get('salary'),
            job_data.get('apply_link'),
            job_data.get('deadline'),
            job_data.get('posted_date', datetime.now().date()),
            job_data.get('job_type', 'government'),
            job_data.get('source'),
            job_data.get('description'),
            json.dumps(job_data.get('skills', [])),
            unique_id
        ))
        conn.commit()
        return True
    except Exception as e:
        print(f"Error saving job: {e}")
        return False
    finally:
        conn.close()

def get_all_jobs(limit=50, job_type=None):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    query = "SELECT * FROM jobs WHERE is_live = 1"
    params = []
    
    if job_type:
        query += " AND job_type = ?"
        params.append(job_type)
        
    query += " ORDER BY posted_date DESC LIMIT ?"
    params.append(limit)
    
    cursor.execute(query, params)
    jobs = [dict(row) for row in cursor.fetchall()]
    
    # Parse JSON fields
    for job in jobs:
        if job['skills']:
            try:
                job['skills'] = json.loads(job['skills'])
            except:
                job['skills'] = []
                
    conn.close()
    return jobs

if __name__ == "__main__":
    init_db()
