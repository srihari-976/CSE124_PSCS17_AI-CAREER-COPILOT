import re
from typing import Dict, List
try:
    import PyPDF2
except ImportError:
    PyPDF2 = None
try:
    import docx
except ImportError:
    docx = None
try:
    import spacy
except ImportError:
    spacy = None

class ResumeParser:
    def __init__(self):
        self.nlp = None
        if spacy:
            try:
                self.nlp = spacy.load("en_core_web_sm")
            except:
                pass
    
    def extract_text_from_pdf(self, file_path: str) -> str:
        if not PyPDF2:
            raise ImportError("PyPDF2 not installed")
        text = ""
        try:
            with open(file_path, 'rb') as file:
                pdf_reader = PyPDF2.PdfReader(file)
                for page in pdf_reader.pages:
                    text += page.extract_text()
        except Exception as e:
            print(f"PDF extraction error: {e}")
        return text
    
    def extract_text_from_docx(self, file_path: str) -> str:
        if not docx:
            raise ImportError("python-docx not installed")
        try:
            doc = docx.Document(file_path)
            text = ""
            for paragraph in doc.paragraphs:
                text += paragraph.text + "\n"
        except Exception as e:
            print(f"DOCX extraction error: {e}")
            text = ""
        return text
    
    def extract_email(self, text: str) -> str:
        email_pattern = r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b'
        emails = re.findall(email_pattern, text)
        return emails[0] if emails else ""
    
    def extract_phone(self, text: str) -> str:
        phone_pattern = r'(\+91|91)?[\s-]?[6-9]\d{9}'
        phones = re.findall(phone_pattern, text)
        return phones[0] if phones else ""
    
    def extract_education(self, text: str) -> List[str]:
        education_keywords = ['B.Tech', 'B.E.', 'M.Tech', 'M.E.', 'MBA', 'MCA', 'BCA', 'B.Sc', 'M.Sc', 'B.Com', 'M.Com', 'B.A.', 'M.A.', 'PhD', '10th', '12th', 'Diploma']
        found_education = []
        for keyword in education_keywords:
            if keyword.lower() in text.lower():
                found_education.append(keyword)
        return found_education
    
    def extract_skills(self, text: str) -> List[str]:
        skill_keywords = ['Python', 'Java', 'JavaScript', 'React', 'Node.js', 'SQL', 'MongoDB', 'AWS', 'Docker', 'Kubernetes', 'Machine Learning', 'Data Science', 'Civil Engineering', 'Mechanical', 'Electrical', 'Computer Science', 'Management', 'Finance', 'Marketing', 'HR', 'Accounting']
        found_skills = []
        for skill in skill_keywords:
            if skill.lower() in text.lower():
                found_skills.append(skill)
        return found_skills
    
    def extract_experience(self, text: str) -> int:
        # Extract years of experience
        exp_patterns = [
            r'(\d+)\s*years?\s*of\s*experience',
            r'experience\s*of\s*(\d+)\s*years?',
            r'(\d+)\s*years?\s*experience'
        ]
        
        for pattern in exp_patterns:
            matches = re.findall(pattern, text.lower())
            if matches:
                return int(matches[0])
        return 0
    
    def parse_resume(self, file_path: str) -> Dict:
        # Extract text based on file type
        if file_path.endswith('.pdf'):
            text = self.extract_text_from_pdf(file_path)
        elif file_path.endswith('.docx'):
            text = self.extract_text_from_docx(file_path)
        else:
            raise ValueError("Unsupported file format")
        
        # Extract information
        parsed_data = {
            'email': self.extract_email(text),
            'phone': self.extract_phone(text),
            'education': self.extract_education(text),
            'skills': self.extract_skills(text),
            'experience_years': self.extract_experience(text),
            'raw_text': text[:1000]  # First 1000 chars for context
        }
        
        return parsed_data
    
    def match_jobs(self, resume_data: Dict, jobs: List[Dict]) -> List[Dict]:
        matched_jobs = []
        
        for job in jobs:
            score = 0
            
            # Education matching
            job_qual = job.get('qualification_text', '').lower()
            for edu in resume_data['education']:
                if edu.lower() in job_qual:
                    score += 30
            
            # Skills matching
            job_req = (job.get('requirements_text', '') + ' ' + job.get('requirements_inferred', '')).lower()
            for skill in resume_data['skills']:
                if skill.lower() in job_req:
                    score += 20
            
            # Experience matching
            if resume_data['experience_years'] > 0:
                score += 10
            
            if score > 20:  # Minimum threshold
                job_copy = job.copy()
                job_copy['match_score'] = min(score, 95)  # Cap at 95%
                matched_jobs.append(job_copy)
        
        # Sort by match score
        matched_jobs.sort(key=lambda x: x['match_score'], reverse=True)
        return matched_jobs[:10]  # Top 10 matches