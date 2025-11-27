"""
Enhanced Llama Model Wrapper for RAG
Provides better response generation with context from RAG agent
"""

from llama_model import get_llama_response
import logging

logger = logging.getLogger(__name__)


class LlamaRAGWrapper:
    """Wrapper for Llama model to work with RAG context"""
    
    def __init__(self):
        self.available = False
        try:
            # Test if Llama is available
            test_response = get_llama_response("test")
            if test_response and "JobSphere" in test_response:
                self.available = True
                logger.info("✅ Llama RAG Wrapper initialized")
        except Exception as e:
            logger.warning(f"⚠️ Llama not available: {e}")
    
    def generate(self, prompt, max_tokens=500):
        """Generate response using Llama with RAG context"""
        if not self.available:
            return None
        
        try:
            response = get_llama_response(prompt)
            return response
        except Exception as e:
            logger.error(f"Llama generation error: {e}")
            return None


# Global instance
llama_rag_wrapper = None


def get_llama_rag_wrapper():
    """Get or create Llama RAG wrapper instance"""
    global llama_rag_wrapper
    
    if llama_rag_wrapper is None:
        llama_rag_wrapper = LlamaRAGWrapper()
    
    return llama_rag_wrapper
