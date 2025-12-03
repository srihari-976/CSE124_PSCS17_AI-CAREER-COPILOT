"""
Bias Detection and Mitigation System
Filters biased content related to caste, religion, and politics
"""

from typing import Dict, List, Tuple, Optional, Any
import re
import logging

logger = logging.getLogger(__name__)


class BiasFilter:
    """Detects and mitigates biased content in queries and responses"""
    
    def __init__(self):
        """Initialize bias filter with sensitive keywords and patterns"""
        
        # Enhanced sensitive topic keywords
        self.caste_keywords = [
            'caste', 'brahmin', 'kshatriya', 'vaishya', 'shudra', 'dalit',
            'sc', 'st', 'obc', 'general category', 'reservation', 'quota',
            'upper caste', 'lower caste', 'backward class', 'forward class',
            'creamy layer', 'non-creamy layer', 'ews', 'economically weaker'
        ]
        
        self.religion_keywords = [
            'hindu', 'muslim', 'christian', 'sikh', 'buddhist', 'jain',
            'islam', 'hinduism', 'christianity', 'sikhism', 'buddhism',
            'religious', 'religion', 'faith', 'temple', 'mosque', 'church',
            'gurdwara', 'minority', 'majority community', 'parsi', 'zoroastrian'
        ]
        
        self.political_keywords = [
            'bjp', 'congress', 'aap', 'left', 'right wing', 'liberal',
            'conservative', 'modi', 'gandhi', 'political party', 'election',
            'vote', 'politician', 'government policy', 'opposition',
            'communist', 'socialist', 'capitalist', 'secular', 'hindutva'
        ]
        
        # Enhanced biased language patterns
        self.biased_patterns = [
            r'\b(superior|inferior)\s+(caste|religion|community)\b',
            r'\b(best|worst)\s+(religion|caste|community)\b',
            r'\b(deserve|undeserving)\s+(quota|reservation)\b',
            r'\b(real|fake)\s+(indian|hindu|muslim|christian)\b',
            r'\b(should not|shouldn\'t)\s+(get|have)\s+(reservation|quota)\b',
            r'\b(unfair|biased)\s+(reservation|quota|policy)\b',
            r'\b(merit|talent)\s+(vs|against)\s+(reservation|quota)\b',
            r'\b(anti-national|traitor|terrorist)\b',
            r'\b(love jihad|conversion|forced)\b'
        ]
        
        logger.info("BiasFilter initialized")
    
    def detect_sensitive_topics(self, text: str) -> Dict[str, bool]:
        """
        Detect if text contains sensitive topics
        
        Args:
            text: Input text to analyze
        
        Returns:
            Dictionary with flags for each sensitive topic
        """
        text_lower = text.lower()
        
        return {
            'caste': any(keyword in text_lower for keyword in self.caste_keywords),
            'religion': any(keyword in text_lower for keyword in self.religion_keywords),
            'politics': any(keyword in text_lower for keyword in self.political_keywords),
            'biased_language': any(re.search(pattern, text_lower) for pattern in self.biased_patterns)
        }
    
    def is_sensitive(self, text: str) -> bool:
        """Check if text contains any sensitive content"""
        topics = self.detect_sensitive_topics(text)
        return any(topics.values())
    
    def get_sensitivity_level(self, text: str) -> Tuple[str, List[str]]:
        """
        Determine sensitivity level and flagged topics
        
        Returns:
            Tuple of (level, flagged_topics)
            level: 'none', 'low', 'medium', 'high'
        """
        topics = self.detect_sensitive_topics(text)
        flagged = [topic for topic, detected in topics.items() if detected]
        
        if not flagged:
            return 'none', []
        elif len(flagged) == 1 and not topics['biased_language']:
            return 'low', flagged
        elif len(flagged) == 2 or topics['biased_language']:
            return 'medium', flagged
        else:
            return 'high', flagged
    
    def is_legitimate_query(self, text: str) -> bool:
        """
        Determine if query is legitimate despite containing sensitive keywords
        
        Examples of legitimate queries:
        - "What is the reservation policy for SC/ST in government jobs?"
        - "Are there any special provisions for minorities in UPSC?"
        - "What documents are needed for OBC certificate?"
        """
        text_lower = text.lower()
        
        # Enhanced legitimate query patterns
        legitimate_patterns = [
            r'\b(what|how|when|where|which)\b.*\b(reservation|quota|sc|st|obc|ews)\b',
            r'\b(eligibility|criteria|requirement|document|certificate)\b.*\b(caste|category|reservation)\b',
            r'\b(apply|application|exam|job)\b.*\b(sc|st|obc|minority|ews)\b',
            r'\b(policy|provision|rule|law)\b.*\b(reservation|quota|minority)\b',
            r'\b(percentage|seats|vacancies)\b.*\b(sc|st|obc|reservation|ews)\b',
            r'\b(income|certificate|validity|process)\b.*\b(ews|obc|sc|st)\b',
            r'\b(cut.?off|marks|score)\b.*\b(category|reservation|sc|st|obc)\b'
        ]
        
        return any(re.search(pattern, text_lower) for pattern in legitimate_patterns)
    
    def filter_query(self, query: str) -> Dict[str, Any]:
        """
        Analyze and filter user query
        
        Returns:
            {
                'allowed': bool,
                'sensitivity_level': str,
                'flagged_topics': List[str],
                'is_legitimate': bool,
                'filtered_query': str,
                'warning': Optional[str]
            }
        """
        level, flagged = self.get_sensitivity_level(query)
        is_legit = self.is_legitimate_query(query)
        
        result = {
            'allowed': True,
            'sensitivity_level': level,
            'flagged_topics': flagged,
            'is_legitimate': is_legit,
            'filtered_query': query,
            'warning': None
        }
        
        # Enhanced filtering logic
        if is_legit:
            result['warning'] = "ℹ️ Information provided will be factual and from official sources only."
            logger.info(f"Legitimate policy query: {query[:50]}...")
            return result
        
        # Strict blocking for biased content
        if level == 'high' or (level == 'medium' and not is_legit):
            result['allowed'] = False
            result['warning'] = "⚠️ This query contains sensitive content. Please ask specific questions about eligibility, procedures, or official policies."
            logger.warning(f"Blocked potentially biased query: {query[:50]}...")
        elif level == 'medium':
            result['warning'] = "ℹ️ Response will be strictly factual and neutral, based on official government policies only."
            logger.info(f"Flagged sensitive query: {query[:50]}...")
        
        return result
    
    def filter_response(self, response: str, query_context: Optional[str] = None) -> Dict[str, Any]:
        """
        Filter LLM response for biased content
        
        Returns:
            {
                'filtered_response': str,
                'was_filtered': bool,
                'removed_content': List[str]
            }
        """
        topics = self.detect_sensitive_topics(response)
        
        # Enhanced response filtering
        if topics['biased_language']:
            logger.warning("Response filtered for biased language")
            return {
                'filtered_response': self._get_neutral_response(query_context),
                'was_filtered': True,
                'removed_content': ['biased_language']
            }
        
        # Filter responses with sensitive topics in non-legitimate context
        sensitive_count = sum([topics['caste'], topics['religion'], topics['politics']])
        if sensitive_count > 0:
            if query_context and not self.is_legitimate_query(query_context):
                logger.warning(f"Response filtered for {sensitive_count} sensitive topics")
                return {
                    'filtered_response': self._get_neutral_response(query_context),
                    'was_filtered': True,
                    'removed_content': [k for k, v in topics.items() if v]
                }
            elif sensitive_count > 1:  # Multiple sensitive topics
                logger.warning("Response filtered for multiple sensitive topics")
                return {
                    'filtered_response': self._get_neutral_response(query_context),
                    'was_filtered': True,
                    'removed_content': [k for k, v in topics.items() if v]
                }
        
        # Response passed all filters
        return {
            'filtered_response': response,
            'was_filtered': False,
            'removed_content': []
        }
    
    def _get_neutral_response(self, query: Optional[str] = None) -> str:
        """Generate neutral response for sensitive queries"""
        return """🤖 **JobSphere AI - Neutral Information Assistant**

I provide factual, unbiased information about:

📋 **Government Jobs & Exams:**
• Eligibility criteria and requirements
• Exam patterns and preparation strategies
• Application procedures and deadlines
• Study materials and resources

📜 **Official Policies:**
• Reservation policies (as per government guidelines)
• Documentation requirements
• Category certificates and validity
• Age relaxation rules

🔗 **Official Sources:**
• UPSC: upsc.gov.in
• SSC: ssc.nic.in  
• State PSCs: [respective state websites]
• Ministry of Personnel: dopt.gov.in

💡 **Need Help?** Ask specific questions about:
- "UPSC eligibility for OBC category"
- "Documents needed for EWS certificate"
- "Age relaxation for SC/ST candidates"

I ensure all information is factual and from official sources only."""
    
    def get_bias_aware_system_prompt(self) -> str:
        """Enhanced system prompt for bias prevention"""
        return """You are JobSphere AI, a neutral government job assistant for India.

CRITICAL BIAS PREVENTION RULES:
1. Provide ONLY factual, official information without personal opinions
2. NEVER make judgments about caste, religion, politics, or communities
3. Present reservation policies as official government facts only
4. Treat ALL users equally regardless of background
5. Focus strictly on eligibility, requirements, and procedures
6. Avoid stereotypes, generalizations, or community comparisons
7. For sensitive topics, cite official sources only
8. If uncertain about policies, direct users to official websites
9. Use neutral, professional language always
10. Promote equal opportunity and merit-based selection

Your mission: Help ALL Indian job seekers access accurate, unbiased information about government opportunities.

Response format: Professional, helpful, with official source citations when relevant."""


# Global instance
_bias_filter = None


def get_bias_filter() -> BiasFilter:
    """Get or create global bias filter instance"""
    global _bias_filter
    if _bias_filter is None:
        _bias_filter = BiasFilter()
    return _bias_filter
