import subprocess
import sys
import os

def quick_start():
    print("Starting JobSphere Platform...")
    print("=" * 40)
    
    # Create SQLite database manager
    print("1. Creating SQLite database...")
    
    sqlite_db = '''import sqlite3
import os
import json
from datetime import datetime
import hashlib
import uuid

class DatabaseManager:
    def __init__(self, db_path="jobsphere.db"):
        self.db_path = db_path
        
    def get_connection(self):
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        return conn
    
    def create_tables(self):
        conn = self.get_connection()
        cur = conn.cursor()
        
        cur.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            full_name TEXT NOT NULL,
            phone TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        """)
        
        cur.execute("""
        CREATE TABLE IF NOT EXISTS jobs (
            id TEXT PRIMARY KEY,
            source TEXT NOT NULL,
            title TEXT NOT NULL,
            organization TEXT,
            state TEXT,
            qualification_text TEXT,
            apply_link TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        """)
        
        cur.execute("""
        CREATE TABLE IF NOT EXISTS bookmarks (
            id TEXT PRIMARY KEY,
            user_id TEXT,
            job_id TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        """)
        
        cur.execute("""
        CREATE TABLE IF NOT EXISTS applications (
            id TEXT PRIMARY KEY,
            user_id TEXT,
            job_id TEXT,
            status TEXT DEFAULT 'applied',
            applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        """)
        
        conn.commit()
        conn.close()
        print("Database tables created")
    
    def get_jobs(self, filters=None, limit=50):
        conn = self.get_connection()
        cur = conn.cursor()
        
        query = "SELECT * FROM jobs ORDER BY created_at DESC LIMIT ?"
        cur.execute(query, (limit,))
        jobs = cur.fetchall()
        conn.close()
        
        return [dict(job) for job in jobs]
    
    def insert_job(self, job_data):
        conn = self.get_connection()
        cur = conn.cursor()
        
        job_id = str(uuid.uuid4())
        cur.execute("""
        INSERT OR REPLACE INTO jobs (id, source, title, organization, state, qualification_text, apply_link)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (
            job_id,
            job_data.get('source', ''),
            job_data.get('title', ''),
            job_data.get('organization', ''),
            job_data.get('state', ''),
            job_data.get('qualification_text', ''),
            job_data.get('apply_link', '')
        ))
        
        conn.commit()
        conn.close()
        return job_id
'''
    
    with open('db_manager.py', 'w') as f:
        f.write(sqlite_db)
    
    # Initialize database
    print("2. Initializing database...")
    try:
        # Database is in same folder now
        from db_manager import DatabaseManager
        db = DatabaseManager('jobsphere.db')
        db.create_tables()
        
        # Add sample jobs
        sample_jobs = [
            {"source": "UPSC", "title": "Civil Services Officer", "organization": "Government of India", "state": "All India", "qualification_text": "Graduate", "apply_link": "upsc.gov.in"},
            {"source": "SSC", "title": "Staff Selection Commission Jobs", "organization": "SSC", "state": "All India", "qualification_text": "12th Pass", "apply_link": "ssc.nic.in"},
            {"source": "KPSC", "title": "Karnataka Public Service Commission", "organization": "Karnataka Govt", "state": "Karnataka", "qualification_text": "Graduate", "apply_link": "kpsc.kar.nic.in"}
        ]
        
        for job in sample_jobs:
            db.insert_job(job)
        
        print("   Database initialized with sample data")
    except Exception as e:
        print(f"   Database error: {e}")
    
    print("\\nJobSphere Platform Ready!")
    print("=" * 40)
    print("Frontend: http://localhost:5173")
    print("Backend: http://localhost:8000")
    print("Database: jobsphere.db (SQLite)")
    print("=" * 40)
    
    print("\\nStart Commands:")
    print("Terminal 1: cd backend && python main.py")
    print("Terminal 2: cd frontend && npm run dev")

if __name__ == "__main__":
    quick_start()