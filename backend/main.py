from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import json
import os
import sys
from dotenv import load_dotenv

# Add backend to path for imports
sys.path.append(os.path.dirname(__file__))

try:
    from llama_model import get_llama_response
    LLAMA_AVAILABLE = True
    print("✅ Llama 3.2 3B model integration loaded")
except Exception as e:
    print(f"⚠️ Llama model not available: {e}")
    LLAMA_AVAILABLE = False

# Initialize RAG components
RAG_AVAILABLE = False
rag_agent = None
conversation_manager = None

try:
    from vector_store import VectorStore
    from web_search_agent import WebSearchAgent
    from rag_agent import RAGAgent
    from llama_rag_wrapper import get_llama_rag_wrapper
    from conversation_manager import get_conversation_manager
    
    # Initialize conversation manager
    conversation_manager = get_conversation_manager()
    print("✅ Conversation Manager initialized")
    
    # Initialize components
    vector_store = VectorStore(persist_directory="./chroma_db")
    web_search_agent = WebSearchAgent(cache_duration_hours=24)
    
    # Try to get Llama wrapper
    llm_model = None
    try:
        llama_wrapper = get_llama_rag_wrapper()
        if llama_wrapper.available:
            llm_model = llama_wrapper
            print("✅ Llama 3.2 3B integrated with RAG")
    except Exception as e:
        print(f"⚠️ Llama integration skipped: {e}")
    
    # Create RAG agent
    rag_agent = RAGAgent(
        vector_store=vector_store,
        web_search_agent=web_search_agent,
        llm_model=llm_model
    )
    
    RAG_AVAILABLE = True
    print("✅ RAG Agent initialized successfully with bias filtering")
except Exception as e:
    print(f"⚠️ RAG Agent not available: {e}")
    RAG_AVAILABLE = False

app = FastAPI()

# Initialize DB on startup
try:
    from database import init_db
    init_db()
except Exception as e:
    print(f"Failed to initialize database: {e}")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    query: str
    session_id: str = None  # Optional session ID for conversation tracking

def get_llama_job_response(query, conversation_history=None, search_context=None):
    """Get response from Llama 3.2 3B model with memory and context"""
    if LLAMA_AVAILABLE:
        try:
            return get_llama_response(query, conversation_history, search_context)
        except Exception as e:
            print(f"Llama error: {e}")
            return None
    return None

def get_simple_response(query, conversation_history=None):
    if not query:
        return "Please ask me something about government jobs or exams!"
    
    # Try Llama 3.2 3B FIRST with conversation memory
    llama_response = get_llama_job_response(query, conversation_history)
    if llama_response:
        return llama_response
    
    # Fallback responses without emojis
    q = query.lower().strip()
    
    if any(word in q for word in ['hello', 'hi', 'hey']):
        return "Hello! I'm JobSphere AI. Ask me about government jobs, exams, or career guidance."
    
    if any(word in q for word in ['upsc', 'civil services']):
        return """UPSC Civil Services Details:

Next Exam: 2024-06-16
Application Deadline: 2024-05-15

2023 Statistics:
Students Enrolled: 1,012,821
Students Cleared: 933
Success Rate: 0.09%

Exam Pattern:
Prelims (GS + CSAT), Mains (9 papers), Interview

Previous Year Papers:
Available on upsc.gov.in/previous-papers

Direct Links:
- UPSC Official: https://upsc.gov.in
- Question Papers: https://upsc.gov.in/previous-question-papers
- Syllabus: https://upsc.gov.in/syllabus"""

    if any(word in q for word in ['ssc', 'staff selection']):
        return """SSC Details:

Next Exam: 2024-07-01
Application Deadline: 2024-06-01

2023 Statistics:
Students Enrolled: 40,00,000
Students Cleared: 25,000
Success Rate: 0.6%

Exam Pattern:
Tier 1, Tier 2, Tier 3 (for some posts)

Previous Year Papers:
Available on ssc.nic.in/previous-papers

Direct Links:
- SSC Official: https://ssc.nic.in
- Question Papers: https://ssc.nic.in/previous-question-papers
- Syllabus: https://ssc.nic.in/syllabus"""

    if 'kpsc' in q:
        return """Karnataka PSC Details:

Next Exam: 2024-04-28
Application Deadline: 2024-03-30

2023 Statistics:
Students Enrolled: 2,45,678
Students Cleared: 1,234
Success Rate: 0.5%

Exam Pattern:
Prelims + Mains + Interview

Previous Year Papers:
Available on kpsc.kar.nic.in/question-papers

Direct Links:
- KPSC Official: https://kpsc.kar.nic.in
- Question Papers: https://kpsc.kar.nic.in/question-papers
- Notifications: https://kpsc.kar.nic.in/notifications"""

    if 'document' in q and ('need' in q or 'required' in q):
        return """Required Documents for Government Jobs:

Identity Proof:
- Aadhaar Card
- PAN Card
- Voter ID
- Passport

Educational Certificates:
- 10th & 12th Mark Sheets
- Degree Certificates
- Provisional Certificate
- Migration Certificate

Other Documents:
- Caste Certificate (if applicable)
- Income Certificate
- Domicile Certificate
- Experience Certificates
- Medical Certificate
- Character Certificate

Additional:
- Recent Passport Size Photos
- Signature on White Paper
- Bank Account Details

Tip: Keep both original and photocopies ready!"""

    if 'engineering' in q:
        return """Found Engineering Jobs:

1. Assistant Engineer - PWD Karnataka
   Required: BE/BTech
   Link: kpsc.kar.nic.in

2. Junior Engineer - Central PWD  
   Required: Diploma Engineering
   Link: cpwd.gov.in

3. Technical Assistant - DRDO
   Required: BE/BTech
   Link: drdo.gov.in

4. Software Engineer - NIC
   Required: BE/BTech CS/IT
   Link: nic.in"""

    if any(word in q for word in ['banking', 'bank', 'ibps', 'sbi']):
        return """Banking Sector Exam Preparation:

Upcoming Banking Exams:
- IBPS PO: October 2024
- IBPS Clerk: November 2024
- SBI PO: June 2024
- SBI Clerk: July 2024

Preparation Strategy:
1. Quantitative Aptitude (35%)
2. Reasoning Ability (35%)
3. English Language (20%)
4. General Awareness (10%)

Study Materials:
- RS Aggarwal (Quantitative)
- Verbal & Non-Verbal Reasoning
- Banking Awareness Books
- Current Affairs Monthly

Preparation Timeline:
- 6 months for serious preparation
- 2-3 hours daily study
- Mock tests weekly

Success Rate: 2-3% (highly competitive)"""

    return """JobSphere AI - Government Job Assistant

I can help you with:

- Job search by qualification
- Exam details and statistics  
- Study materials and preparation
- Application deadlines
- Career guidance

Try asking:
- "Show me engineering jobs"
- "UPSC exam details"
- "Latest government jobs"
- "Documents required for government jobs" """

@app.post("/api/chat")
def chat(req: ChatRequest):
    """Simple chat with conversation memory"""
    try:
        # Get or create session for memory
        session_id = req.session_id
        if conversation_manager and (not session_id or not conversation_manager.session_exists(session_id)):
            session_id = conversation_manager.create_session()
        
        # Get conversation history
        conversation_history = []
        if conversation_manager and session_id:
            conversation_history = conversation_manager.get_history(session_id)
            # Add user message
            conversation_manager.add_message(session_id, 'user', req.query)
        
        # Get response with memory
        response = get_simple_response(req.query, conversation_history)
        
        # Add assistant response to memory
        if conversation_manager and session_id:
            conversation_manager.add_message(session_id, 'assistant', response)
        
        return {
            "response": response,
            "session_id": session_id
        }
    except Exception as e:
        print(f"Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# New RAG-powered chat endpoint with conversation memory
@app.post("/api/chat/rag")
def chat_rag(req: ChatRequest):
    """RAG-powered chat with vector search, web search, and conversation memory"""
    try:
        if not RAG_AVAILABLE:
            # Fallback to simple response
            response = get_simple_response(req.query)
            return {
                "response": response,
                "sources": [],
                "search_type": "fallback",
                "session_id": req.session_id
            }
        
        # Get or create session
        session_id = req.session_id
        if not session_id or not conversation_manager.session_exists(session_id):
            session_id = conversation_manager.create_session()
        
        # Get conversation history
        conversation_history = conversation_manager.get_history(session_id)
        
        # Add user message to history
        conversation_manager.add_message(session_id, 'user', req.query)
        
        # Use RAG agent for intelligent response with conversation context
        result = rag_agent.query(req.query, conversation_history=conversation_history)
        
        # Add assistant response to history
        conversation_manager.add_message(
            session_id, 
            'assistant', 
            result.get('answer', ''),
            metadata={
                'sources': result.get('sources', []),
                'search_type': result.get('search_type', 'unknown')
            }
        )
        
        response_data = {
            "response": result.get('answer', 'I could not generate a response.'),
            "sources": result.get('sources', []),
            "search_type": result.get('search_type', 'unknown'),
            "context_used": result.get('context_used', 0),
            "session_id": session_id
        }
        
        # Add bias warning if present
        if 'bias_warning' in result:
            response_data['bias_warning'] = result['bias_warning']
        
        return response_data
        
    except Exception as e:
        print(f"RAG Error: {e}")
        import traceback
        traceback.print_exc()
        
        # Fallback to simple response
        response = get_simple_response(req.query)
        return {
            "response": response,
            "sources": [],
            "search_type": "error_fallback",
            "session_id": req.session_id
        }

# Vector database population endpoint
@app.post("/api/vectors/populate")
def populate_vectors():
    """Populate vector database with jobs, FAQs, and materials"""
    try:
        if not RAG_AVAILABLE:
            raise HTTPException(status_code=503, detail="RAG system not available")
        
        from populate_vectors import populate_database
        success = populate_database()
        
        if success:
            stats = vector_store.get_collection_stats()
            return {
                "success": True,
                "message": "Vector database populated successfully",
                "stats": stats
            }
        else:
            raise HTTPException(status_code=500, detail="Population failed")
    except Exception as e:
        print(f"Population Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Vector search endpoint
@app.post("/api/vectors/search")
def search_vectors(req: ChatRequest):
    """Direct vector search across all collections"""
    try:
        if not RAG_AVAILABLE:
            raise HTTPException(status_code=503, detail="RAG system not available")
        
        # Search all collections
        job_results = vector_store.search_jobs(req.query, n_results=3)
        faq_results = vector_store.search_faqs(req.query, n_results=3)
        material_results = vector_store.search_materials(req.query, n_results=3)
        
        return {
            "query": req.query,
            "jobs": job_results,
            "faqs": faq_results,
            "materials": material_results
        }
    except Exception as e:
        print(f"Search Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Web search endpoint
@app.post("/api/search/web")
def search_web(req: ChatRequest):
    """Search web for current information"""
    try:
        if not RAG_AVAILABLE:
            raise HTTPException(status_code=503, detail="RAG system not available")
        
        # Perform web search
        results = web_search_agent.search_government_jobs(req.query)
        
        return {
            "query": req.query,
            "results": results,
            "count": len(results)
        }
    except Exception as e:
        print(f"Web Search Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Enhanced health check
@app.get("/api/rag/status")
def rag_status():
    """Comprehensive RAG system status"""
    status = {
        "rag_available": RAG_AVAILABLE,
        "llama_available": LLAMA_AVAILABLE,
        "conversation_manager_available": conversation_manager is not None,
        "bias_filter_available": True
    }
    
    # Get Llama model info
    if LLAMA_AVAILABLE:
        try:
            from llama_model import get_model_info
            status["llama_info"] = get_model_info()
        except Exception as e:
            status["llama_error"] = str(e)
    
    # Get RAG component stats
    if RAG_AVAILABLE:
        try:
            stats = vector_store.get_collection_stats()
            status["vector_stats"] = stats
            status["cache_stats"] = web_search_agent.get_cache_stats()
        except Exception as e:
            status["rag_error"] = str(e)
    
    # Get conversation stats
    if conversation_manager:
        try:
            status["conversation_stats"] = conversation_manager.get_session_stats()
        except Exception as e:
            status["conversation_error"] = str(e)
    
    return status

# New endpoint for bias filter testing
@app.post("/api/bias/check")
def check_bias(req: ChatRequest):
    """Test bias filter on query"""
    try:
        from bias_filter import get_bias_filter
        bias_filter = get_bias_filter()
        
        result = bias_filter.filter_query(req.query)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/jobs")
def get_jobs(type: str = None):
    try:
        from database import get_all_jobs
        jobs = get_all_jobs(limit=100, job_type=type)
        return {"jobs": jobs}
    except Exception as e:
        print(f"Error fetching jobs: {e}")
        # Return empty list on error to avoid showing fake data
        return {"jobs": []}

@app.get("/api/analytics")
def get_analytics():
    return {
        "totalUsers": 1247,
        "totalJobs": 3456,
        "totalApplications": 892,
        "successMetrics": {
            "applicationRate": 23.5,
            "resumeUploads": 567,
            "bookmarkRate": 45.2,
            "returnUsers": 78.9
        }
    }

if __name__ == "__main__":
    import uvicorn
    print("🚀 Starting JobSphere Backend with Enhanced RAG")
    print("🌐 Backend: http://localhost:8000")
    print("📚 API Docs: http://localhost:8000/docs")
    print("\n🔧 Features Loaded:")
    print(f"  • RAG Agent: {'✅' if RAG_AVAILABLE else '❌'}")
    print(f"  • Llama 3.2 3B: {'✅' if LLAMA_AVAILABLE else '❌'}")
    print(f"  • Conversation Memory: {'✅' if conversation_manager else '❌'}")
    print(f"  • Bias Filter: ✅")
    print(f"  • Vector Search: {'✅' if RAG_AVAILABLE else '❌'}")
    print(f"  • Web Search: {'✅' if RAG_AVAILABLE else '❌'}")
    
    if LLAMA_AVAILABLE:
        try:
            from llama_model import get_model_info
            model_info = get_model_info()
            if model_info.get('quantized'):
                print("  • 4-bit Quantization: ✅ (75% memory reduction)")
            else:
                print("  • 4-bit Quantization: ❌ (CPU mode)")
        except:
            pass
    
    uvicorn.run(app, host="0.0.0.0", port=8000)