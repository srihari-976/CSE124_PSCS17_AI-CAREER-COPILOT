"""
RAG (Retrieval-Augmented Generation) Agent
Combines vector search, web search, and LLM for intelligent responses
"""

from typing import List, Dict, Any, Optional
import logging
import re

logger = logging.getLogger(__name__)


class RAGAgent:
    """Main RAG agent coordinating retrieval and generation"""
    
    def __init__(self, vector_store=None, web_search_agent=None, llm_model=None):
        """Initialize RAG agent with components"""
        self.vector_store = vector_store
        self.web_search_agent = web_search_agent
        self.llm_model = llm_model
        logger.info("RAGAgent initialized")
    
    def query(self, user_query: str, conversation_history: List[Dict] = None) -> Dict[str, Any]:
        """
        Process user query through RAG pipeline
        
        Returns:
            {
                'answer': str,
                'sources': List[Dict],
                'search_type': str
            }
        """
        try:
            # Route query to appropriate search strategy
            search_type = self._route_query(user_query)
            
            # Retrieve relevant context
            context = self._retrieve_context(user_query, search_type)
            
            # Generate response using LLM
            answer = self._generate_response(user_query, context, conversation_history)
            
            return {
                'answer': answer,
                'sources': context.get('sources', []),
                'search_type': search_type,
                'context_used': len(context.get('sources', []))
            }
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
        """Generate response using LLM with retrieved context"""
        try:
            # Build prompt with context
            prompt = self._build_prompt(query, context, conversation_history)
            
            # Generate response using LLM
            if self.llm_model:
                try:
                    response = self.llm_model.generate(prompt, max_tokens=500)
                    return response
                except Exception as e:
                    logger.error(f"LLM generation failed: {e}")
            
            # Fallback: Return context-based response
            return self._fallback_response(query, context)
        
        except Exception as e:
            logger.error(f"Response generation failed: {e}")
            return "I found some relevant information but couldn't generate a proper response. Please try rephrasing your question."
    
    def _build_prompt(self, query: str, context: Dict, conversation_history: List[Dict] = None) -> str:
        """Build prompt for LLM with context"""
        # Format context sources
        context_text = ""
        for i, source in enumerate(context.get('sources', [])[:5], 1):
            if source['type'] == 'job':
                context_text += f"\n[Source {i}] Job: {source['title']}\n{source['content']}\n"
            elif source['type'] == 'faq':
                context_text += f"\n[Source {i}] FAQ: {source['content']}\n"
            elif source['type'] == 'material':
                context_text += f"\n[Source {i}] Study Material: {source['content']}\n"
            elif source['type'] == 'web':
                context_text += f"\n[Source {i}] Web: {source['title']}\n{source['content']}\n"
        
        # Build prompt
        prompt = f"""You are JobSphere AI, an intelligent assistant for government job seekers in India. 
Answer the user's question based on the following context. Be helpful, accurate, and concise.

Context:
{context_text}

User Question: {query}

Assistant Response:"""
        
        return prompt
    
    def _fallback_response(self, query: str, context: Dict) -> str:
        """Generate fallback response when LLM is unavailable"""
        sources = context.get('sources', [])
        
        if not sources:
            return "I don't have specific information about that. Could you please rephrase your question or ask about specific government jobs, exam preparation, or application procedures?"
        
        # Create response from sources
        response = "Based on the available information:\n\n"
        
        for i, source in enumerate(sources[:3], 1):
            if source['type'] == 'job':
                response += f"{i}. {source['title']}: {source['content'][:200]}...\n\n"
            elif source['type'] in ['faq', 'material', 'web']:
                response += f"{i}. {source['content'][:200]}...\n\n"
        
        response += "Would you like more details about any of these?"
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
