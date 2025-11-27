import sqlite3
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
