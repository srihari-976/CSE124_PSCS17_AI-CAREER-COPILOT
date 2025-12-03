import React, { useState, forwardRef, useImperativeHandle } from 'react';
import { MessageCircle, X, Mic, Send, Loader2 } from 'lucide-react';
import { samplePrompts } from '../data/mockData';
import { api } from '../utils/api.jsx';

const examPrompts = [
  "UPSC exam details and statistics",
  "KPSC next exam date and papers",
  "SSC previous year question papers",
  "How many students cleared UPSC 2023?",
  "Show me exam statistics"
];

const ChatWidget = forwardRef((props, ref) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [language, setLanguage] = useState('EN');
  const [isListening, setIsListening] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);

  const languages = { EN: 'English', HI: 'हिंदी', PA: 'ਪੰਜਾਬੀ' };

  // Generate session ID on mount
  React.useEffect(() => {
    if (!sessionId) {
      const newSessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      setSessionId(newSessionId);
    }
  }, []);

  const handleSend = async (message = input) => {
    if (!message.trim() || isLoading) return;

    const userMessage = { type: 'user', content: message };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Use RAG endpoint for intelligent responses with session tracking
      const response = await fetch('http://localhost:8000/api/chat/rag', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: message,
          session_id: sessionId
        })
      });

      const data = await response.json();

      if (data && data.response) {
        // Update session ID if server provided a new one
        if (data.session_id && data.session_id !== sessionId) {
          setSessionId(data.session_id);
        }

        const botMessage = {
          type: 'bot',
          content: data.response,
          source: 'JobSphere AI',
          searchType: data.search_type,
          sources: data.sources || [],
          biasWarning: data.bias_warning
        };

        setMessages(prev => [...prev, botMessage, {
          type: 'suggestions',
          content: 'Try asking:'
        }]);
      } else {
        throw new Error('No response received');
      }
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, {
        type: 'bot',
        content: 'I\'m having trouble connecting right now. Please try again in a moment.',
        source: 'System'
      }, {
        type: 'suggestions',
        content: 'Try asking:'
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  useImperativeHandle(ref, () => ({
    openChat: () => setIsOpen(true)
  }));

  const startVoiceRecognition = () => {
    if ('webkitSpeechRecognition' in window) {
      const recognition = new window.webkitSpeechRecognition();
      recognition.lang = language === 'HI' ? 'hi-IN' : language === 'PA' ? 'pa-IN' : 'en-IN';
      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
      };
      recognition.start();
    }
  };

  return (
    <>
      {/* Chat Bubble */}
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 w-14 h-14 bg-primary-600 text-white rounded-full shadow-lg hover:bg-primary-700 transition-all z-50 ${isOpen ? 'hidden' : 'flex'} items-center justify-center`}
        aria-label="Open chat"
      >
        <MessageCircle size={24} />
      </button>

      {/* Chat Widget */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 w-96 h-[500px] bg-white rounded-lg shadow-2xl border z-50 flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b bg-primary-600 text-white rounded-t-lg">
            <div className="flex items-center gap-2">
              <MessageCircle size={20} />
              <span className="font-semibold">JobSphere AI</span>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="text-xs bg-primary-700 text-white border-none rounded px-2 py-1"
                aria-label="Select language"
              >
                {Object.entries(languages).map(([code, name]) => (
                  <option key={code} value={code}>{code}</option>
                ))}
              </select>
              <button
                onClick={() => setIsOpen(false)}
                className="hover:bg-primary-700 p-1 rounded"
                aria-label="Close chat"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-80">
            {isLoading && messages.length > 0 && (
              <div className="flex items-center gap-2 text-gray-500 text-sm">
                <Loader2 size={16} className="animate-spin" />
                <span>JobSphere AI is thinking...</span>
              </div>
            )}
            {messages.length === 0 ? (
              <div className="space-y-2">
                <div className="bg-blue-50 p-3 rounded-lg mb-3">
                  <p className="text-sm text-blue-800 font-medium">👋 Hi! I'm JobSphere AI</p>
                  <p className="text-xs text-blue-600 mt-1">Ask me about government jobs, exams, or career guidance!</p>
                </div>
                <p className="text-sm text-gray-600 mb-3">Try asking:</p>
                {[...samplePrompts, ...examPrompts].map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(prompt)}
                    disabled={isLoading}
                    className="block w-full text-left text-xs bg-gray-100 hover:bg-gray-200 p-2 rounded transition-colors disabled:opacity-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            ) : (
              messages.map((msg, idx) => (
                <div key={idx}>
                  {msg.type === 'suggestions' ? (
                    <div className="space-y-2 mt-3">
                      <p className="text-xs text-gray-500 mb-2">{msg.content}</p>
                      {[...samplePrompts, ...examPrompts].map((prompt, pidx) => (
                        <button
                          key={pidx}
                          onClick={() => handleSend(prompt)}
                          disabled={isLoading}
                          className="block w-full text-left text-xs bg-gray-100 hover:bg-gray-200 p-2 rounded transition-colors disabled:opacity-50"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className={`${msg.type === 'user' ? 'text-right' : 'text-left'}`}>
                      <div className={`inline-block p-2 rounded-lg max-w-xs text-sm ${msg.type === 'user'
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-100 text-gray-800'
                        }`}>
                        <div className="whitespace-pre-line" dangerouslySetInnerHTML={{
                          __html: msg.content
                            .replace(/🔗 \[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" class="inline-flex items-center gap-1 bg-blue-500 text-white px-2 py-1 rounded text-xs hover:bg-blue-600 transition-colors">🔗 $1</a>')
                            .replace(/📥 \[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" class="inline-flex items-center gap-1 bg-green-500 text-white px-2 py-1 rounded text-xs hover:bg-green-600 transition-colors">📥 $1</a>')
                            .replace(/📥 ([^\n]+)/g, '<a href="#" class="inline-flex items-center gap-1 bg-green-500 text-white px-2 py-1 rounded text-xs hover:bg-green-600 transition-colors">📥 $1</a>')
                            .replace(/🔗 ([^\n]+)/g, '<a href="#" class="inline-flex items-center gap-1 bg-blue-500 text-white px-2 py-1 rounded text-xs hover:bg-blue-600 transition-colors">🔗 $1</a>')
                            .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
                            .replace(/\* ([^\n]+)/g, '• $1')
                            .replace(/\n/g, '<br/>')
                        }} />
                        {msg.source && (
                          <div className="mt-2 space-y-1">
                            <div className="text-xs opacity-75 flex items-center gap-2">
                              <span className="bg-green-100 text-green-800 px-2 py-0.5 rounded">
                                {msg.source}
                              </span>
                              {msg.searchType && (
                                <span className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded text-xs">
                                  {msg.searchType.replace(/_/g, ' ')}
                                </span>
                              )}
                            </div>
                            {msg.biasWarning && (
                              <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded text-xs text-yellow-800">
                                ⚠️ {msg.biasWarning}
                              </div>
                            )}
                            {msg.sources && msg.sources.length > 0 && (
                              <div className="mt-2 pt-2 border-t border-gray-200">
                                <p className="text-xs text-gray-600 mb-1">📚 Sources ({msg.sources.length}):</p>
                                <div className="space-y-1">
                                  {msg.sources.slice(0, 3).map((source, idx) => (
                                    <div key={idx} className="text-xs bg-gray-50 p-1.5 rounded">
                                      <span className="font-semibold text-gray-700">
                                        {source.type === 'job' && '💼 '}
                                        {source.type === 'faq' && '❓ '}
                                        {source.type === 'material' && '📖 '}
                                        {source.type === 'web' && '🌐 '}
                                        {source.title}
                                      </span>
                                      {source.url && (
                                        <a href={source.url} target="_blank" rel="noopener noreferrer" className="ml-1 text-blue-600 hover:underline">
                                          🔗
                                        </a>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Input */}
          <div className="p-4 border-t">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
                placeholder={isLoading ? "AI is responding..." : "Ask JobSphere..."}
                disabled={isLoading}
                className="flex-1 text-sm border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Chat input"
              />
              <button
                onClick={startVoiceRecognition}
                disabled={isLoading}
                className={`p-2 rounded-lg transition-colors disabled:opacity-50 ${isListening ? 'bg-red-500 text-white' : 'bg-gray-100 hover:bg-gray-200'
                  }`}
                aria-label="Voice input"
              >
                <Mic size={16} />
              </button>
              <button
                onClick={() => handleSend()}
                disabled={isLoading || !input.trim()}
                className="p-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Send message"
              >
                {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
});

export default ChatWidget;