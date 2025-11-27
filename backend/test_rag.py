"""
RAG System Test Script
Tests all RAG endpoints and functionality
"""

import requests
import json

BASE_URL = "http://localhost:8000"

def test_rag_status():
    """Test RAG system status"""
    print("\n" + "="*50)
    print("TEST 1: RAG System Status")
    print("="*50)
    
    response = requests.get(f"{BASE_URL}/api/rag/status")
    data = response.json()
    
    print(f"RAG Available: {data.get('rag_available')}")
    print(f"Llama Available: {data.get('llama_available')}")
    
    if 'vector_stats' in data:
        print("\nVector Database Stats:")
        for collection, count in data['vector_stats'].items():
            print(f"  {collection}: {count} entries")
    
    if 'cache_stats' in data:
        print(f"\nCache Entries: {data['cache_stats'].get('total_entries', 0)}")
    
    return data.get('rag_available', False)


def test_vector_search():
    """Test vector search"""
    print("\n" + "="*50)
    print("TEST 2: Vector Search")
    print("="*50)
    
    query = "how to apply for government jobs"
    print(f"Query: {query}")
    
    response = requests.post(
        f"{BASE_URL}/api/vectors/search",
        json={"query": query}
    )
    data = response.json()
    
    print(f"\nJobs found: {len(data.get('jobs', []))}")
    print(f"FAQs found: {len(data.get('faqs', []))}")
    print(f"Materials found: {len(data.get('materials', []))}")
    
    if data.get('faqs'):
        print("\nTop FAQ:")
        faq = data['faqs'][0]
        print(f"  {faq.get('document', '')[:100]}...")


def test_web_search():
    """Test web search"""
    print("\n" + "="*50)
    print("TEST 3: Web Search")
    print("="*50)
    
    query = "latest government job notifications"
    print(f"Query: {query}")
    
    response = requests.post(
        f"{BASE_URL}/api/search/web",
        json={"query": query}
    )
    data = response.json()
    
    print(f"\nResults found: {data.get('count', 0)}")
    
    if data.get('results'):
        print("\nTop Result:")
        result = data['results'][0]
        print(f"  Title: {result.get('title', '')}")
        print(f"  Source: {result.get('source', '')}")


def test_rag_chat():
    """Test RAG chat endpoint"""
    print("\n" + "="*50)
    print("TEST 4: RAG Chat")
    print("="*50)
    
    test_queries = [
        "How do I prepare for government exams?",
        "What documents are needed for job applications?",
        "Latest government job vacancies",
        "Tell me about UPSC exam"
    ]
    
    for query in test_queries:
        print(f"\nQuery: {query}")
        
        response = requests.post(
            f"{BASE_URL}/api/chat/rag",
            json={"query": query}
        )
        data = response.json()
        
        print(f"Search Type: {data.get('search_type', 'unknown')}")
        print(f"Sources Used: {data.get('context_used', 0)}")
        print(f"Response: {data.get('response', '')[:150]}...")
        
        if data.get('sources'):
            print(f"Source Types: {[s.get('type') for s in data['sources'][:3]]}")


def run_all_tests():
    """Run all tests"""
    print("\n" + "="*60)
    print("🚀 RAG SYSTEM TEST SUITE")
    print("="*60)
    
    try:
        # Test 1: Status
        rag_available = test_rag_status()
        
        if not rag_available:
            print("\n❌ RAG system not available. Tests aborted.")
            return
        
        # Test 2: Vector Search
        test_vector_search()
        
        # Test 3: Web Search
        test_web_search()
        
        # Test 4: RAG Chat
        test_rag_chat()
        
        print("\n" + "="*60)
        print("✅ ALL TESTS COMPLETED")
        print("="*60)
        
    except requests.exceptions.ConnectionError:
        print("\n❌ ERROR: Cannot connect to backend")
        print("Make sure the backend is running on http://localhost:8000")
    except Exception as e:
        print(f"\n❌ ERROR: {e}")


if __name__ == "__main__":
    run_all_tests()
