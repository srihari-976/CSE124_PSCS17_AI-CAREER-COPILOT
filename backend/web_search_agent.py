"""
Web Search Agent for real-time information retrieval
Uses DuckDuckGo for web search without API keys
"""

from duckduckgo_search import DDGS
from typing import List, Dict, Any
import logging
from datetime import datetime, timedelta
import json

logger = logging.getLogger(__name__)


class WebSearchAgent:
    """Handles web search for current news and information"""
    
    def __init__(self, cache_duration_hours: int = 24):
        """Initialize web search agent"""
        self.ddgs = DDGS()
        self.cache = {}
        self.cache_duration = timedelta(hours=cache_duration_hours)
        logger.info("WebSearchAgent initialized")
    
    def search_news(self, query: str, max_results: int = 5) -> List[Dict[str, Any]]:
        """Search for recent news articles"""
        try:
            # Check cache first
            cache_key = f"news_{query}"
            if self._is_cache_valid(cache_key):
                logger.info(f"Returning cached results for: {query}")
                return self.cache[cache_key]['data']
            
            # Perform search
            results = []
            try:
                # DuckDuckGo news search
                news_results = self.ddgs.news(query, max_results=max_results)
                
                for result in news_results:
                    results.append({
                        'title': result.get('title', ''),
                        'url': result.get('url', ''),
                        'snippet': result.get('body', ''),
                        'date': result.get('date', ''),
                        'source': result.get('source', 'Unknown')
                    })
            except Exception as e:
                logger.error(f"DuckDuckGo news search failed: {e}")
            
            # Cache results
            self.cache[cache_key] = {
                'data': results,
                'timestamp': datetime.now()
            }
            
            logger.info(f"Found {len(results)} news results for: {query}")
            return results
        except Exception as e:
            logger.error(f"News search failed: {e}")
            return []
    
    def search_web(self, query: str, max_results: int = 5) -> List[Dict[str, Any]]:
        """General web search"""
        try:
            # Check cache
            cache_key = f"web_{query}"
            if self._is_cache_valid(cache_key):
                return self.cache[cache_key]['data']
            
            # Perform search
            results = []
            try:
                search_results = self.ddgs.text(query, max_results=max_results)
                
                for result in search_results:
                    results.append({
                        'title': result.get('title', ''),
                        'url': result.get('href', ''),
                        'snippet': result.get('body', '')
                    })
            except Exception as e:
                logger.error(f"DuckDuckGo web search failed: {e}")
            
            # Cache results
            self.cache[cache_key] = {
                'data': results,
                'timestamp': datetime.now()
            }
            
            logger.info(f"Found {len(results)} web results for: {query}")
            return results
        except Exception as e:
            logger.error(f"Web search failed: {e}")
            return []
    
    def search_government_jobs(self, keywords: str) -> List[Dict[str, Any]]:
        """Search for government job news and updates"""
        enhanced_query = f"government jobs {keywords} India latest news"
        return self.search_news(enhanced_query, max_results=10)
    
    def _is_cache_valid(self, key: str) -> bool:
        """Check if cached data is still valid"""
        if key not in self.cache:
            return False
        
        cached_time = self.cache[key]['timestamp']
        return datetime.now() - cached_time < self.cache_duration
    
    def clear_cache(self):
        """Clear all cached results"""
        self.cache = {}
        logger.info("Cache cleared")
    
    def get_cache_stats(self) -> Dict[str, Any]:
        """Get cache statistics"""
        return {
            'total_entries': len(self.cache),
            'entries': list(self.cache.keys())
        }
