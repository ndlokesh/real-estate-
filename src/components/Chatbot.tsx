'use client';

import { useState, useRef, useEffect } from 'react';
import { sendMessage, Message } from '@/app/actions/chat';
import { MessageSquareText, X, Send, User, Bot, Loader2, Sparkles } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

export function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'bot'; text: string }[]>([
    {
      role: 'bot',
      text: "Hello ji! Welcome to PrimeHoldings. I'm Priya, your personal property consultant. I'd love to help you find your perfect home! May I start with your name please?",
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [conversationHistory, setConversationHistory] = useState<Message[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!inputMessage.trim() || isLoading || isComplete) return;

    const userText = inputMessage.trim();
    setInputMessage('');
    setMessages(prev => [...prev, { role: 'user', text: userText }]);
    setIsLoading(true);

    try {
      const result = await sendMessage(conversationHistory, userText);

      // Update conversation history for context
      setConversationHistory(prev => [
        ...prev,
        { role: 'user', content: userText },
        { role: 'assistant', content: result.reply },
      ]);

      setMessages(prev => [...prev, { role: 'bot', text: result.reply }]);

      if (result.isComplete) {
        setIsComplete(true);
      }
    } catch (error) {
      console.error(error);
      setMessages(prev => [
        ...prev,
        { role: 'bot', text: 'Oops! Something went wrong. Please try again in a moment.' },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setMessages([{
      role: 'bot',
      text: "Hello ji! Welcome to PrimeHoldings. I'm Priya, your personal property consultant. I'd love to help you find your perfect home! May I start with your name please?",
    }]);
    setConversationHistory([]);
    setIsComplete(false);
    setInputMessage('');
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {isOpen && (
        <div className="mb-4 w-80 sm:w-96 overflow-hidden rounded-2xl shadow-2xl bg-white border border-gray-200 flex flex-col h-[520px]"
          style={{ animation: 'slideUp 0.3s ease-out' }}>

          {/* Header */}
          <div className="bg-[#0b1f3c] text-white p-4 flex justify-between items-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-400 opacity-10 rounded-full -mr-10 -mt-10 blur-xl" />
            <div className="relative z-10 flex items-center gap-3">
              <div className="bg-yellow-500 p-2 rounded-full shadow-lg relative">
                <Bot className="w-5 h-5 text-[#0b1f3c]" />
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-[#0b1f3c]" />
              </div>
              <div>
                <h3 className="font-semibold text-base tracking-wide">Priya</h3>
                <p className="text-yellow-300 text-xs">Virtual Property Consultant</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {isComplete && (
                <button onClick={handleReset}
                  className="relative z-10 hover:bg-white/20 px-2 py-1 rounded-full text-xs text-yellow-300 transition-colors">
                  New Chat
                </button>
              )}
              <button onClick={() => setIsOpen(false)}
                className="relative z-10 hover:bg-white/20 p-2 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Chat Area */}
          <div className="flex-1 p-4 overflow-y-auto bg-gray-50 flex flex-col gap-4" ref={scrollRef}>
            {messages.map((msg, idx) => (
              <div key={idx} className={twMerge(
                'flex gap-2 max-w-[88%]',
                msg.role === 'user' ? 'self-end flex-row-reverse' : 'self-start'
              )}>
                <div className={twMerge(
                  'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1',
                  msg.role === 'user' ? 'bg-gray-200' : 'bg-[#0b1f3c]'
                )}>
                  {msg.role === 'user'
                    ? <User className="w-4 h-4 text-gray-600" />
                    : <Bot className="w-4 h-4 text-yellow-400" />}
                </div>
                <div className={twMerge(
                  'px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm',
                  msg.role === 'user'
                    ? 'bg-[#0b1f3c] text-white rounded-tr-sm'
                    : 'bg-white border border-gray-100 text-gray-800 rounded-tl-sm'
                )}>
                  {msg.text}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex gap-2 self-start max-w-[88%]">
                <div className="w-8 h-8 rounded-full bg-[#0b1f3c] flex items-center justify-center flex-shrink-0 mt-1">
                  <Bot className="w-4 h-4 text-yellow-400" />
                </div>
                <div className="px-4 py-3 rounded-2xl bg-white border border-gray-100 rounded-tl-sm flex items-center gap-1 shadow-sm">
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" />
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.5s]" />
                </div>
              </div>
            )}

            {isComplete && (
              <div className="mx-auto mt-2 px-4 py-2 bg-green-50 border border-green-200 rounded-full text-xs text-green-700 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Lead captured! Our advisor will call you shortly.</span>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="p-3 bg-white border-t border-gray-100">
            {isComplete ? (
              <p className="text-center text-xs text-gray-400 py-1.5">
                Conversation complete ✓
              </p>
            ) : (
              <div className="flex items-center gap-2 bg-gray-50 p-1.5 rounded-full border border-gray-200 focus-within:border-[#0b1f3c] focus-within:ring-2 focus-within:ring-blue-900/10 transition-all">
                <input
                  type="text"
                  placeholder="Type your message..."
                  className="flex-1 bg-transparent px-3 py-2 outline-none text-sm text-gray-700"
                  value={inputMessage}
                  onChange={e => setInputMessage(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSend()}
                  disabled={isLoading}
                />
                <button
                  onClick={handleSend}
                  disabled={isLoading || !inputMessage.trim()}
                  className="bg-yellow-500 hover:bg-yellow-400 disabled:opacity-50 text-[#0b1f3c] p-2 rounded-full transition-colors"
                >
                  {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5 ml-0.5" />}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Floating Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-[#0b1f3c] hover:bg-[#163666] text-white p-4 rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.2)] hover:shadow-[0_8px_40px_rgb(11,31,60,0.4)] transition-all group relative"
          style={{ animation: 'pulse 2s infinite' }}
        >
          <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white flex items-center justify-center">
            <span className="text-[8px] font-bold text-white">1</span>
          </div>
          <MessageSquareText className="w-8 h-8 relative z-10 text-yellow-400 group-hover:scale-110 transition-transform" />
        </button>
      )}

      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px) scale(0.95); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
    </div>
  );
}
