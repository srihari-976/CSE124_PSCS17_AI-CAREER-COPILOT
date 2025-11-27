from backend.database import save_job, init_db
import json

def seed_data():
    init_db()
    
    jobs = [
        {
            "title": "Assistant Engineer (Civil)",
            "organization": "PWD Karnataka",
            "state": "Karnataka",
            "qualification_text": "BE/BTech in Civil Engineering",
            "salary": "₹43,100 - ₹83,900",
            "apply_link": "https://kpsc.kar.nic.in",
            "deadline": "2024-12-31",
            "job_type": "government",
            "source": "KPSC",
            "description": "Recruitment for Assistant Engineer in Public Works Department.",
            "skills": ["Civil Engineering", "Construction", "AutoCAD"]
        },
        {
            "title": "Software Developer",
            "organization": "National Informatics Centre",
            "state": "Delhi",
            "qualification_text": "BE/BTech/MCA",
            "salary": "₹56,100 - ₹1,77,500",
            "apply_link": "https://nic.in",
            "deadline": "2024-11-30",
            "job_type": "government",
            "source": "NIC",
            "description": "Development of e-Governance applications.",
            "skills": ["Java", "Python", "SQL", "Web Development"]
        },
        {
            "title": "Probationary Officer",
            "organization": "State Bank of India",
            "state": "All India",
            "qualification_text": "Any Graduate",
            "salary": "₹65,000 approx",
            "apply_link": "https://sbi.co.in/careers",
            "deadline": "2024-12-15",
            "job_type": "government",
            "source": "SBI",
            "description": "Recruitment of Probationary Officers in SBI.",
            "skills": ["Banking", "Finance", "Communication"]
        },
        {
            "title": "Data Analyst",
            "organization": "NITI Aayog",
            "state": "Delhi",
            "qualification_text": "Master's in Economics/Statistics",
            "salary": "₹80,000/month",
            "apply_link": "https://niti.gov.in",
            "deadline": "2024-12-20",
            "job_type": "government",
            "source": "NITI Aayog",
            "description": "Analysis of government schemes and data.",
            "skills": ["Data Analysis", "Statistics", "Excel", "Python"]
        },
        {
            "title": "Junior Engineer (Electrical)",
            "organization": "Indian Railways",
            "state": "Various",
            "qualification_text": "Diploma in Electrical Engineering",
            "salary": "₹35,400 - ₹1,12,400",
            "apply_link": "https://indianrailways.gov.in",
            "deadline": "2025-01-10",
            "job_type": "government",
            "source": "RRB",
            "description": "Maintenance of electrical assets in Railways.",
            "skills": ["Electrical Engineering", "Maintenance", "Safety"]
        }
    ]
    
    count = 0
    for job in jobs:
        if save_job(job):
            count += 1
            
    print(f"Seeded {count} jobs into database.")

if __name__ == "__main__":
    seed_data()
