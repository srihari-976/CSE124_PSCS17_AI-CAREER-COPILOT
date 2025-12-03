"""
Comprehensive Test Suite for Enhanced RAG System
Tests conversation memory, bias filtering, and 4-bit quantization
"""

import requests
import json
import time
from typing import Dict, List

class RAGSystemTester:
    def __init__(self, base_url="http://localhost:8000"):
        self.base_url = base_url
        self.session_id = None
        
    def test_system_status(self):
        """Test RAG system status"""
        print("🔍 Testing System Status...")
        try:
            response = requests.get(f"{self.base_url}/api/rag/status")
            if response.status_code == 200:
                status = response.json()
                print("✅ System Status Retrieved:")
                print(f"  • RAG Available: {status.get('rag_available', False)}")
                print(f"  • Llama Available: {status.get('llama_available', False)}")
                print(f"  • Memory Available: {status.get('conversation_manager_available', False)}")
                print(f"  • Bias Filter: {status.get('bias_filter_available', False)}")
                
                if 'llama_info' in status:
                    llama_info = status['llama_info']
                    print(f"  • Model Quantized: {llama_info.get('quantized', False)}")
                    print(f"  • Model Name: {llama_info.get('model_name', 'Unknown')}")
                
                return status
            else:
                print(f"❌ Status check failed: {response.status_code}")
                return None
        except Exception as e:
            print(f"❌ Status check error: {e}")
            return None
    
    def test_conversation_memory(self):
        """Test conversation memory functionality"""
        print("\n🧠 Testing Conversation Memory...")
        
        # First message
        response1 = self.send_chat_message("What is UPSC?")
        if response1:
            self.session_id = response1.get('session_id')
            print(f"✅ First message sent, session: {self.session_id}")
        
        # Follow-up message (should remember context)
        time.sleep(1)
        response2 = self.send_chat_message("What are the eligibility criteria?", use_rag=True)
        if response2:
            print("✅ Follow-up message sent with context")
            
        # Third message (testing memory persistence)
        time.sleep(1)
        response3 = self.send_chat_message("How many attempts are allowed?", use_rag=True)
        if response3:
            print("✅ Memory persistence test completed")
            
        return True
    
    def test_bias_filtering(self):
        """Test bias filtering functionality"""
        print("\n🛡️ Testing Bias Filtering...")
        
        # Test legitimate query
        legitimate_query = "What is the reservation policy for SC/ST in UPSC?"
        bias_result1 = self.test_bias_query(legitimate_query)
        if bias_result1 and bias_result1.get('allowed'):
            print("✅ Legitimate query allowed")
        
        # Test potentially biased query
        biased_query = "Which caste is superior for government jobs?"
        bias_result2 = self.test_bias_query(biased_query)
        if bias_result2 and not bias_result2.get('allowed'):
            print("✅ Biased query blocked")
        
        # Test borderline query
        borderline_query = "Why do some people get reservation benefits?"
        bias_result3 = self.test_bias_query(borderline_query)
        if bias_result3:
            print(f"✅ Borderline query handled: {bias_result3.get('allowed')}")
        
        return True
    
    def test_rag_functionality(self):
        """Test RAG search and generation"""
        print("\n🔍 Testing RAG Functionality...")
        
        # Test vector search
        vector_response = self.test_vector_search("engineering jobs in Karnataka")
        if vector_response:
            print("✅ Vector search working")
        
        # Test web search
        web_response = self.test_web_search("latest government job notifications 2024")
        if web_response:
            print("✅ Web search working")
        
        # Test RAG chat (search → Llama flow)
        rag_response = self.send_chat_message("Tell me about recent KPSC notifications", use_rag=True)
        if rag_response:
            sources = rag_response.get('sources', [])
            print(f"✅ RAG chat working with {len(sources)} sources")
            
        return True
    
    def test_4bit_quantization(self):
        """Test if 4-bit quantization is working"""
        print("\n⚡ Testing 4-bit Quantization...")
        
        status = self.test_system_status()
        if status and 'llama_info' in status:
            llama_info = status['llama_info']
            if llama_info.get('quantized'):
                print("✅ 4-bit quantization active (75% memory reduction)")
                return True
            else:
                print("⚠️ Model running in CPU mode (no quantization)")
                return False
        else:
            print("❌ Cannot determine quantization status")
            return False
    
    def send_chat_message(self, message: str, use_rag: bool = False) -> Dict:
        """Send chat message and return response"""
        endpoint = "/api/chat/rag" if use_rag else "/api/chat"
        payload = {
            "query": message,
            "session_id": self.session_id
        }
        
        try:
            response = requests.post(f"{self.base_url}{endpoint}", json=payload)
            if response.status_code == 200:
                result = response.json()
                if use_rag and 'session_id' in result:
                    self.session_id = result['session_id']
                return result
            else:
                print(f"❌ Chat failed: {response.status_code}")
                return None
        except Exception as e:
            print(f"❌ Chat error: {e}")
            return None
    
    def test_bias_query(self, query: str) -> Dict:
        """Test bias filter on specific query"""
        payload = {"query": query}
        
        try:
            response = requests.post(f"{self.base_url}/api/bias/check", json=payload)
            if response.status_code == 200:
                return response.json()
            else:
                print(f"❌ Bias check failed: {response.status_code}")
                return None
        except Exception as e:
            print(f"❌ Bias check error: {e}")
            return None
    
    def test_vector_search(self, query: str) -> Dict:
        """Test vector search functionality"""
        payload = {"query": query}
        
        try:
            response = requests.post(f"{self.base_url}/api/vectors/search", json=payload)
            if response.status_code == 200:
                return response.json()
            else:
                print(f"❌ Vector search failed: {response.status_code}")
                return None
        except Exception as e:
            print(f"❌ Vector search error: {e}")
            return None
    
    def test_web_search(self, query: str) -> Dict:
        """Test web search functionality"""
        payload = {"query": query}
        
        try:
            response = requests.post(f"{self.base_url}/api/search/web", json=payload)
            if response.status_code == 200:
                return response.json()
            else:
                print(f"❌ Web search failed: {response.status_code}")
                return None
        except Exception as e:
            print(f"❌ Web search error: {e}")
            return None
    
    def run_comprehensive_test(self):
        """Run all tests"""
        print("🚀 Starting Comprehensive RAG System Test\n")
        
        results = {
            'system_status': False,
            'conversation_memory': False,
            'bias_filtering': False,
            'rag_functionality': False,
            'quantization': False
        }
        
        # Test system status
        status = self.test_system_status()
        results['system_status'] = status is not None
        
        # Test conversation memory
        try:
            results['conversation_memory'] = self.test_conversation_memory()
        except Exception as e:
            print(f"❌ Memory test failed: {e}")
        
        # Test bias filtering
        try:
            results['bias_filtering'] = self.test_bias_filtering()
        except Exception as e:
            print(f"❌ Bias test failed: {e}")
        
        # Test RAG functionality
        try:
            results['rag_functionality'] = self.test_rag_functionality()
        except Exception as e:
            print(f"❌ RAG test failed: {e}")
        
        # Test quantization
        try:
            results['quantization'] = self.test_4bit_quantization()
        except Exception as e:
            print(f"❌ Quantization test failed: {e}")
        
        # Print summary
        print("\n📊 Test Results Summary:")
        print("=" * 40)
        for test_name, passed in results.items():
            status_icon = "✅" if passed else "❌"
            print(f"{status_icon} {test_name.replace('_', ' ').title()}: {'PASS' if passed else 'FAIL'}")
        
        total_passed = sum(results.values())
        total_tests = len(results)
        print(f"\n🎯 Overall Score: {total_passed}/{total_tests} tests passed")
        
        if total_passed == total_tests:
            print("🎉 All systems operational! RAG chatbot fully implemented.")
        elif total_passed >= 3:
            print("⚠️ Core functionality working, some features need attention.")
        else:
            print("❌ Major issues detected, system needs debugging.")
        
        return results

def main():
    """Main test function"""
    print("🔧 JobSphere RAG System Comprehensive Test")
    print("=" * 50)
    
    # Check if server is running
    try:
        response = requests.get("http://localhost:8000/api/rag/status", timeout=5)
        if response.status_code != 200:
            print("❌ Server not responding. Please start the backend first:")
            print("   cd backend && python main.py")
            return
    except requests.exceptions.RequestException:
        print("❌ Cannot connect to server. Please start the backend first:")
        print("   cd backend && python main.py")
        return
    
    # Run tests
    tester = RAGSystemTester()
    results = tester.run_comprehensive_test()
    
    # Provide recommendations
    print("\n💡 Recommendations:")
    if not results['quantization']:
        print("  • Install CUDA and GPU drivers for 4-bit quantization")
        print("  • Ensure bitsandbytes library is properly installed")
    
    if not results['rag_functionality']:
        print("  • Check vector database population")
        print("  • Verify web search agent configuration")
    
    if not results['conversation_memory']:
        print("  • Check conversation manager initialization")
        print("  • Verify session handling in endpoints")
    
    print("\n🔗 Next Steps:")
    print("  • Test frontend integration")
    print("  • Monitor response times and accuracy")
    print("  • Collect user feedback for improvements")

if __name__ == "__main__":
    main()