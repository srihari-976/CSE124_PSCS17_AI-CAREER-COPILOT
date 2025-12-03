"""
RAG (Retrieval-Augmented Generation) Agent
Combines vector search, web search, and LLM for intelligent responses
Supports conversation memory and bias mitigation
"""

from typing import List, Dict, Any, Optional
import logging
import re
from bias_filter import get_bias_filter

logger = logging.getLogger(__name__)


class RAGAgent:
    """Main RAG agent coordinating retrieval and generation"""
    
    def __init__(self, vector_store=None, web_search_agent=None, llm_model=None):
        """Initialize RAG agent with components"""
        self.vector_store = vector_store
        self.web_search_agent = web_search_agent
        self.llm_model = llm_model
        self.bias_filter = get_bias_filter()
        logger.info("RAGAgent initialized with bias filtering")
    
    def query(self, user_query: str, conversation_history: List[Dict] = None) -> Dict[str, Any]:
        """
        Process user query through RAG pipeline with bias filtering
        
        Args:
            user_query: User's question
            conversation_history: Previous conversation messages
        
        Returns:
            {
                'answer': str,
                'sources': List[Dict],
                'search_type': str,
                'bias_warning': Optional[str]
            }
        """
        try:
            # Filter query for bias
            query_filter = self.bias_filter.filter_query(user_query)
            
            if not query_filter['allowed']:
                logger.warning(f"Blocked biased query: {user_query[:50]}...")
                return {
                    'answer': self.bias_filter._get_neutral_response(user_query),
                    'sources': [],
                    'search_type': 'blocked',
                    'bias_warning': query_filter['warning']
                }
            
            # Route query to appropriate search strategy
            search_type = self._route_query(user_query)
            
            # Retrieve relevant context
            context = self._retrieve_context(user_query, search_type)
            
            # Generate response using LLM
            answer = self._generate_response(user_query, context, conversation_history)
            
            # Filter response for bias
            response_filter = self.bias_filter.filter_response(answer, user_query)
            final_answer = response_filter['filtered_response']
            
            result = {
                'answer': final_answer,
                'sources': context.get('sources', []),
                'search_type': search_type,
                'context_used': len(context.get('sources', []))
            }
            
            # Add warning if query was flagged
            if query_filter['warning']:
                result['bias_warning'] = query_filter['warning']
            
            # Add warning if response was filtered
            if response_filter['was_filtered']:
                result['bias_warning'] = "Response was filtered to ensure neutrality."
                logger.info(f"Filtered response for bias: {response_filter['removed_content']}")
            
            return result
            
        except Exception as e:
            logger.error(f"RAG query failed: {e}")
            return {
                'answer': "I apologize, but I encountered an error processing your question. Please try again.",
                'sources': [],
                'search_type': 'error'
            }
    
    def _route_query(self, query: str) -> str:
        """Determine which search strategy to use"""
        query_lower = query.lower()
        
        # Keywords for different search types
        job_keywords = ['job', 'vacancy', 'position', 'recruitment', 'hiring', 'notification']
        news_keywords = ['latest', 'recent', 'news', 'update', 'current', 'today', 'new']
        study_keywords = ['study', 'prepare', 'exam', 'syllabus', 'mock test', 'practice']
        faq_keywords = ['how to', 'what is', 'how do i', 'can i', 'should i']
        
        # Check for job-related queries
        if any(keyword in query_lower for keyword in job_keywords):
            if any(keyword in query_lower for keyword in news_keywords):
                return 'web_jobs'  # Latest job news
            return 'vector_jobs'  # Search job database
        
        # Check for study material queries
        if any(keyword in query_lower for keyword in study_keywords):
            return 'vector_materials'
        
        # Check for FAQ queries
        if any(keyword in query_lower for keyword in faq_keywords):
            return 'vector_faqs'
        
        # Check for news queries
        if any(keyword in query_lower for keyword in news_keywords):
            return 'web_news'
        
        # Default to hybrid search
        return 'hybrid'
    
    def _retrieve_context(self, query: str, search_type: str) -> Dict[str, Any]:
        """Retrieve relevant context based on search type"""
        context = {
            'sources': [],
            'search_type': search_type
        }
        
        try:
            if search_type == 'vector_jobs' and self.vector_store:
                # Search job database
                results = self.vector_store.search_jobs(query, n_results=5)
                context['sources'].extend(self._format_job_sources(results))
            
            elif search_type == 'vector_materials' and self.vector_store:
                # Search study materials
                results = self.vector_store.search_materials(query, n_results=3)
                context['sources'].extend(self._format_material_sources(results))
            
            elif search_type == 'vector_faqs' and self.vector_store:
                # Search FAQs
                results = self.vector_store.search_faqs(query, n_results=3)
                context['sources'].extend(self._format_faq_sources(results))
            
            elif search_type == 'web_jobs' and self.web_search_agent:
                # Search web for job news
                results = self.web_search_agent.search_government_jobs(query)
                context['sources'].extend(self._format_web_sources(results))
            
            elif search_type == 'web_news' and self.web_search_agent:
                # Search web for general news
                results = self.web_search_agent.search_news(query)
                context['sources'].extend(self._format_web_sources(results))
            
            elif search_type == 'hybrid':
                # Combine multiple sources
                if self.vector_store:
                    job_results = self.vector_store.search_jobs(query, n_results=2)
                    faq_results = self.vector_store.search_faqs(query, n_results=2)
                    context['sources'].extend(self._format_job_sources(job_results))
                    context['sources'].extend(self._format_faq_sources(faq_results))
                
                if self.web_search_agent:
                    web_results = self.web_search_agent.search_web(query, max_results=2)
                    context['sources'].extend(self._format_web_sources(web_results))
        
        except Exception as e:
            logger.error(f"Context retrieval failed: {e}")
        
        return context
    
    def _generate_response(self, query: str, context: Dict, conversation_history: List[Dict] = None) -> str:
        """Generate response using search → Llama flow"""
        try:
            # Step 1: Prepare search context for Llama
            search_context = self._format_search_context(context)
            
            # Step 2: Use Llama with search context and conversation memory
            if self.llm_model:
                try:
                    from llama_model import get_llama_response
                    response = get_llama_response(
                        query, 
                        conversation_history=conversation_history,
                        search_context=search_context
                    )
                    if response:
                        return response
                except Exception as e:
                    logger.error(f"Llama generation failed: {e}")
            
            # Step 3: Fallback with context
            return self._fallback_response(query, context)
        
        except Exception as e:
            logger.error(f"Response generation failed: {e}")
            return "I found relevant information but couldn't generate a proper response. Please try rephrasing your question."
    
    def _format_search_context(self, context: Dict) -> str:
        """Format search results for Llama input"""
        if not context.get('sources'):
            return ""
        
        formatted_context = "Relevant Information Found:\n\n"
        
        for i, source in enumerate(context['sources'][:5], 1):
            if source['type'] == 'job':
                formatted_context += f"{i}. JOB: {source['title']}\n{source['content'][:300]}\n\n"
            elif source['type'] == 'faq':
                formatted_context += f"{i}. FAQ: {source['content'][:300]}\n\n"
            elif source['type'] == 'material':
                formatted_context += f"{i}. STUDY MATERIAL: {source['content'][:300]}\n\n"
            elif source['type'] == 'web':
                formatted_context += f"{i}. WEB: {source['title']}\n{source['content'][:300]}\n\n"
        
        return formatted_context
    
    def _fallback_response(self, query: str, context: Dict) -> str:
        """Enhanced fallback with search context"""
        sources = context.get('sources', [])
        
        if not sources:
            return """I don't have specific information about that. I can help with:

🔍 Government job searches
📚 Exam preparation guidance  
📋 Application procedures
📄 Document requirements
🗓️ Important dates and deadlines

Try asking: "Latest UPSC notifications" or "SSC exam preparation"""
        
        # Enhanced response with search results
        response = "📊 **Based on search results:**\n\n"
        
        for i, source in enumerate(sources[:3], 1):
            if source['type'] == 'job':
                response += f"**{i}. {source['title']}**\n{source['content'][:250]}...\n\n"
            elif source['type'] == 'faq':
                response += f"**{i}. FAQ Answer:**\n{source['content'][:250]}...\n\n"
            elif source['type'] == 'material':
                response += f"**{i}. Study Resource:**\n{source['content'][:250]}...\n\n"
            elif source['type'] == 'web':
                response += f"**{i}. {source['title']}**\n{source['content'][:250]}...\n\n"
        
        response += "💡 Need more specific information? Ask follow-up questions!"
        return response
    
    def _format_job_sources(self, results: List[Dict]) -> List[Dict]:
        """Format job search results"""
        formatted = []
        for result in results:
            metadata = result.get('metadata', {})
            formatted.append({
                'type': 'job',
                'title': metadata.get('title', 'Job Listing'),
                'content': result.get('document', ''),
                'metadata': metadata
            })
        return formatted
    
    def _format_faq_sources(self, results: List[Dict]) -> List[Dict]:
        """Format FAQ search results"""
        formatted = []
        for result in results:
            formatted.append({
                'type': 'faq',
                'title': 'FAQ',
                'content': result.get('document', ''),
                'metadata': result.get('metadata', {})
            })
        return formatted
    
    def _format_material_sources(self, results: List[Dict]) -> List[Dict]:
        """Format study material results"""
        formatted = []
        for result in results:
            metadata = result.get('metadata', {})
            formatted.append({
                'type': 'material',
                'title': metadata.get('title', 'Study Material'),
                'content': result.get('document', ''),
                'metadata': metadata
            })
        return formatted
    
    def _format_web_sources(self, results: List[Dict]) -> List[Dict]:
        """Format web search results"""
        formatted = []
        for result in results:
            formatted.append({
                'type': 'web',
                'title': result.get('title', ''),
                'content': result.get('snippet', ''),
                'url': result.get('url', ''),
                'metadata': {}
            })
        return formatted
