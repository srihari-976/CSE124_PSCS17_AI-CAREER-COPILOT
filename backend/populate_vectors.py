"""
Populate Vector Database with Job Data, FAQs, and Study Materials
Run this script to initialize ChromaDB collections
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from vector_store import VectorStore
from database import get_all_jobs
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


# Sample FAQs for government job seekers
SAMPLE_FAQS = [
    {
        'question': 'How do I apply for government jobs?',
        'answer': 'Visit the official PGRKAM website, register with your email, search for relevant positions, and submit your application with required documents before the deadline.',
        'category': 'application'
    },
    {
        'question': 'What documents are needed for government job applications?',
        'answer': 'Typically required: Educational certificates, ID proof (Aadhar/PAN), caste certificate (if applicable), recent passport photos, and experience certificates if required.',
        'category': 'documents'
    },
    {
        'question': 'How can I prepare for government job exams?',
        'answer': 'Focus on: Current affairs, General knowledge, Reasoning, Quantitative aptitude, and English. Practice mock tests regularly and review previous year question papers.',
        'category': 'preparation'
    },
    {
        'question': 'What is the age limit for government jobs?',
        'answer': 'Generally 18-35 years for most positions. Age relaxation available for SC/ST (5 years), OBC (3 years), and PwD candidates. Check specific job notifications for exact limits.',
        'category': 'eligibility'
    },
    {
        'question': 'How do I check my application status?',
        'answer': 'Login to the PGRKAM portal, go to "My Applications" section, and track status. You will also receive email notifications for important updates.',
        'category': 'application'
    },
    {
        'question': 'What is the selection process for government jobs?',
        'answer': 'Typical process: Written exam → Interview → Document verification → Medical examination → Final selection. Process varies by organization and position level.',
        'category': 'selection'
    },
    {
        'question': 'Can I apply for multiple government jobs simultaneously?',
        'answer': 'Yes, you can apply for multiple positions as long as you meet eligibility criteria and can manage exam schedules if they overlap.',
        'category': 'application'
    },
    {
        'question': 'How long does the recruitment process take?',
        'answer': 'Typically 3-6 months from application to final result. Complex positions may take 6-12 months. Timeline varies by organization and position.',
        'category': 'timeline'
    },
    {
        'question': 'What is the exam pattern for most government jobs?',
        'answer': 'Common pattern: Multiple choice questions covering General Awareness, Reasoning, Quantitative Aptitude, English, and subject-specific topics. Duration: 2-3 hours.',
        'category': 'exam'
    },
    {
        'question': 'Are there application fees for government jobs?',
        'answer': 'Fees vary by organization (₹100-₹1000). Fee exemption available for SC/ST/PwD/Women candidates in many cases. Check specific job notifications.',
        'category': 'fees'
    }
]

# Sample study materials
SAMPLE_MATERIALS = [
    {
        'title': 'Resume Building Guide',
        'content': 'Create an ATS-friendly resume: Use clear headings, standard fonts (Arial, Calibri), include keywords from job description, list education and experience in reverse chronological order, quantify achievements, keep it to 1-2 pages, proofread carefully.',
        'topic': 'resume',
        'difficulty': 'beginner'
    },
    {
        'title': 'Interview Preparation Tips',
        'content': 'Prepare for interviews: Research the organization, practice common questions (strengths, weaknesses, why this job), prepare STAR method answers, dress professionally, arrive early, bring extra copies of resume, prepare questions to ask interviewer.',
        'topic': 'interview',
        'difficulty': 'intermediate'
    },
    {
        'title': 'Aptitude Test Strategies',
        'content': 'Excel in aptitude tests: Practice time management, solve easier questions first, eliminate wrong options, use approximation for calculations, practice mental math, review basic formulas regularly, take mock tests weekly.',
        'topic': 'aptitude',
        'difficulty': 'intermediate'
    },
    {
        'title': 'Current Affairs Study Plan',
        'content': 'Stay updated with current affairs: Read newspapers daily (The Hindu, Indian Express), follow PIB updates, watch news debates, make notes of important events, focus on government schemes, international relations, sports, awards, and economic developments.',
        'topic': 'current_affairs',
        'difficulty': 'beginner'
    },
    {
        'title': 'English Communication Skills',
        'content': 'Improve English communication: Read English newspapers and books, practice speaking daily, learn 10 new words daily, understand grammar rules, watch English news, participate in group discussions, write essays on current topics.',
        'topic': 'english',
        'difficulty': 'beginner'
    },
    {
        'title': 'Time Management for Exams',
        'content': 'Manage exam time effectively: Allocate time per section based on marks, attempt known questions first, mark difficult questions for review, keep 10-15 minutes for review, don\'t spend too long on single question, maintain steady pace.',
        'topic': 'exam_strategy',
        'difficulty': 'intermediate'
    }
]


def populate_database():
    """Populate vector database with all collections"""
    try:
        logger.info("Initializing Vector Store...")
        vector_store = VectorStore(persist_directory="./chroma_db")
        
        # 1. Populate Jobs Collection
        logger.info("Populating jobs collection...")
        try:
            jobs = get_all_jobs()
            if jobs and len(jobs) > 0:
                success = vector_store.add_jobs(jobs)
                if success:
                    logger.info(f"✅ Added {len(jobs)} jobs to vector store")
                else:
                    logger.warning("Failed to add jobs")
            else:
                logger.warning("No jobs found in database")
        except Exception as e:
            logger.error(f"Error populating jobs: {e}")
        
        # 2. Populate FAQs Collection
        logger.info("Populating FAQs collection...")
        try:
            success = vector_store.add_faqs(SAMPLE_FAQS)
            if success:
                logger.info(f"✅ Added {len(SAMPLE_FAQS)} FAQs to vector store")
        except Exception as e:
            logger.error(f"Error populating FAQs: {e}")
        
        # 3. Populate Study Materials Collection
        logger.info("Populating study materials collection...")
        try:
            success = vector_store.add_materials(SAMPLE_MATERIALS)
            if success:
                logger.info(f"✅ Added {len(SAMPLE_MATERIALS)} materials to vector store")
        except Exception as e:
            logger.error(f"Error populating materials: {e}")
        
        # Print statistics
        stats = vector_store.get_collection_stats()
        logger.info("\n" + "="*50)
        logger.info("📊 Vector Database Statistics:")
        logger.info(f"   Jobs: {stats['jobs']} entries")
        logger.info(f"   FAQs: {stats['faqs']} entries")
        logger.info(f"   Materials: {stats['materials']} entries")
        logger.info("="*50 + "\n")
        
        logger.info("✅ Database population completed successfully!")
        return True
        
    except Exception as e:
        logger.error(f"❌ Database population failed: {e}")
        return False


if __name__ == "__main__":
    print("\n🚀 Starting Vector Database Population...\n")
    success = populate_database()
    
    if success:
        print("\n✅ SUCCESS: Vector database is ready!")
        print("You can now use the RAG agent for intelligent chat responses.\n")
    else:
        print("\n❌ FAILED: Check logs for errors.\n")
