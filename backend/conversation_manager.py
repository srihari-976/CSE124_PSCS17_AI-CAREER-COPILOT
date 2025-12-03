"""
Conversation Memory Manager
Tracks multi-turn conversations and maintains context across queries
"""

from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
import uuid
import logging

logger = logging.getLogger(__name__)


class ConversationManager:
    """Manages conversation history and context for multi-turn interactions"""
    
    def __init__(self, max_history_length: int = 10, session_timeout_hours: int = 24):
        """
        Initialize conversation manager
        
        Args:
            max_history_length: Maximum number of messages to keep per session
            session_timeout_hours: Hours before a session expires
        """
        self.sessions: Dict[str, Dict[str, Any]] = {}
        self.max_history_length = max_history_length
        self.session_timeout = timedelta(hours=session_timeout_hours)
        logger.info("ConversationManager initialized")
    
    def create_session(self) -> str:
        """Create a new conversation session"""
        session_id = str(uuid.uuid4())
        self.sessions[session_id] = {
            'history': [],
            'created_at': datetime.now(),
            'last_accessed': datetime.now(),
            'metadata': {}
        }
        logger.info(f"Created new session: {session_id}")
        return session_id
    
    def add_message(self, session_id: str, role: str, content: str, metadata: Optional[Dict] = None):
        """
        Add a message to conversation history
        
        Args:
            session_id: Session identifier
            role: 'user' or 'assistant'
            content: Message content
            metadata: Optional metadata (sources, search_type, etc.)
        """
        if session_id not in self.sessions:
            logger.warning(f"Session {session_id} not found, creating new session")
            self.sessions[session_id] = {
                'history': [],
                'created_at': datetime.now(),
                'last_accessed': datetime.now(),
                'metadata': {}
            }
        
        message = {
            'role': role,
            'content': content,
            'timestamp': datetime.now().isoformat(),
            'metadata': metadata or {}
        }
        
        self.sessions[session_id]['history'].append(message)
        self.sessions[session_id]['last_accessed'] = datetime.now()
        
        # Trim history if it exceeds max length
        if len(self.sessions[session_id]['history']) > self.max_history_length:
            self.sessions[session_id]['history'] = self.sessions[session_id]['history'][-self.max_history_length:]
        
        logger.debug(f"Added {role} message to session {session_id}")
    
    def get_history(self, session_id: str, last_n: Optional[int] = None) -> List[Dict[str, Any]]:
        """
        Get conversation history for a session
        
        Args:
            session_id: Session identifier
            last_n: Optional, return only last N messages
        
        Returns:
            List of messages in chronological order
        """
        if session_id not in self.sessions:
            logger.warning(f"Session {session_id} not found")
            return []
        
        self.sessions[session_id]['last_accessed'] = datetime.now()
        history = self.sessions[session_id]['history']
        
        if last_n:
            return history[-last_n:]
        return history
    
    def get_context_summary(self, session_id: str, max_messages: int = 5) -> str:
        """
        Get a summary of recent conversation context
        
        Args:
            session_id: Session identifier
            max_messages: Maximum number of recent messages to include
        
        Returns:
            Formatted context string for LLM prompts
        """
        history = self.get_history(session_id, last_n=max_messages)
        
        if not history:
            return ""
        
        context_parts = []
        for msg in history:
            role = "User" if msg['role'] == 'user' else "Assistant"
            context_parts.append(f"{role}: {msg['content']}")
        
        return "\n".join(context_parts)
    
    def clear_session(self, session_id: str):
        """Clear a specific session"""
        if session_id in self.sessions:
            del self.sessions[session_id]
            logger.info(f"Cleared session: {session_id}")
    
    def cleanup_expired_sessions(self):
        """Remove expired sessions"""
        now = datetime.now()
        expired_sessions = []
        
        for session_id, session_data in self.sessions.items():
            last_accessed = session_data['last_accessed']
            if now - last_accessed > self.session_timeout:
                expired_sessions.append(session_id)
        
        for session_id in expired_sessions:
            del self.sessions[session_id]
            logger.info(f"Removed expired session: {session_id}")
        
        return len(expired_sessions)
    
    def get_session_stats(self) -> Dict[str, Any]:
        """Get statistics about active sessions"""
        return {
            'total_sessions': len(self.sessions),
            'active_sessions': sum(1 for s in self.sessions.values() 
                                  if datetime.now() - s['last_accessed'] < timedelta(hours=1)),
            'total_messages': sum(len(s['history']) for s in self.sessions.values())
        }
    
    def session_exists(self, session_id: str) -> bool:
        """Check if a session exists"""
        return session_id in self.sessions


# Global instance
_conversation_manager = None


def get_conversation_manager() -> ConversationManager:
    """Get or create global conversation manager instance"""
    global _conversation_manager
    if _conversation_manager is None:
        _conversation_manager = ConversationManager()
    return _conversation_manager
