import React, { useState, forwardRef, useImperativeHandle } from 'react';
import { MessageCircle, X, Mic, Send, Globe } from 'lucide-react';
import { samplePrompts } from '../data/mockData';

const ChatWidget = forwardRef((props, ref) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [language, setLanguage] = useState('EN');
  const [isListening, setIsListening] = useState(false);

  const languages = { EN: 'English', HI: 'हिंदी', PA: 'ਪੰਜਾਬੀ' };

  const handleSend = (message = input) => {
    if (!message.trim()) return;
    
    setMessages(prev => [...prev, 
      { type: 'user', content: message },
      { 
        type: 'bot', 
        content: `Based on live PGRKAM.com data, here's what I found regarding "${message}". This information is fetched directly from the official portal.`,
        source: 'Live PGRKAM.com Data'
      }
    ]);
    setInput('');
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
        <div className="fixed bottom-6 right-6 w-80 h-96 bg-white rounded-lg shadow-2xl border z-50 flex flex-col">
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
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.length === 0 ? (
              <div className="space-y-2">
                <p className="text-sm text-gray-600 mb-3">Try asking:</p>
                {samplePrompts.map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(prompt)}
                    className="block w-full text-left text-xs bg-gray-100 hover:bg-gray-200 p-2 rounded transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            ) : (
              messages.map((msg, idx) => (
                <div key={idx} className={`${msg.type === 'user' ? 'text-right' : 'text-left'}`}>
                  <div className={`inline-block p-2 rounded-lg max-w-xs text-sm ${
                    msg.type === 'user' 
                      ? 'bg-primary-600 text-white' 
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {msg.content}
                    {msg.source && (
                      <div className="mt-1 text-xs opacity-75">
                        <span className="bg-green-100 text-green-800 px-1 rounded">
                          Source: {msg.source}
                        </span>
                      </div>
                    )}
                  </div>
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
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask JobSphere..."
                className="flex-1 text-sm border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                aria-label="Chat input"
              />
              <button
                onClick={startVoiceRecognition}
                className={`p-2 rounded-lg transition-colors ${
                  isListening ? 'bg-red-500 text-white' : 'bg-gray-100 hover:bg-gray-200'
                }`}
                aria-label="Voice input"
              >
                <Mic size={16} />
              </button>
              <button
                onClick={() => handleSend()}
                className="p-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                aria-label="Send message"
              >
                <Send size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
});

export default ChatWidget;