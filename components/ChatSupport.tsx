import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Loader2, Bot } from 'lucide-react';
import { GoogleGenAI, GenerateContentResponse, Chat } from "@google/genai";

interface ChatSupportProps {
  username: string;
}

interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
}

export default function ChatSupport({ username }: ChatSupportProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { 
      id: 'welcome', 
      role: 'model', 
      text: `Hello ${username}! I'm your Global Survey Market assistant. How can I help you earn more today?` 
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatSession = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
        scrollToBottom();
    }
  }, [messages, isOpen]);

  const initChat = () => {
    if (!chatSession.current) {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      chatSession.current = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
          systemInstruction: `You are the AI Support Agent for 'Global Online Survey Market', a premium survey platform in Kenya.
          
          Key Platform Info:
          - **Registration Fee**: KES 49 (One-time, non-refundable). Required for verification.
          - **Withdrawals**: Minimum KES 5,000. Processed instantly via M-Pesa.
          - **Earnings**: KES 20-500 per survey. Premium tiers (Silver/Gold) earn significantly more.
          - **Survey Frequency**: 3-5 premium surveys/week for active users.
          - **Tiers**: Standard (Free), Premium (KES 80 fee), Elite (KES 2000 fee).
          - **Support**: WhatsApp 0796 335 209 for payment issues.
          
          Tone: Professional, encouraging, and helpful. Keep answers concise (under 60 words when possible).
          If a user asks about payment failure, tell them to check their M-Pesa code (10 alphanumeric chars) or use the WhatsApp support link.
          If a user asks how to earn more, suggest upgrading their tier or completing their profile.
          `
        }
      });
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    // Ensure chat is initialized
    initChat();

    const userMsg: Message = { id: Date.now().toString(), role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      if (chatSession.current) {
        const result = await chatSession.current.sendMessageStream({ message: userMsg.text });
        
        const botMsgId = (Date.now() + 1).toString();
        // Add placeholder for streaming response
        setMessages(prev => [...prev, { id: botMsgId, role: 'model', text: '' }]);

        let fullText = '';
        for await (const chunk of result) {
            const c = chunk as GenerateContentResponse;
            if (c.text) {
                fullText += c.text;
                setMessages(prev => prev.map(m => m.id === botMsgId ? { ...m, text: fullText } : m));
            }
        }
      }
    } catch (error) {
      console.error("Chat error", error);
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: "I'm having trouble connecting to the support server. Please check your internet or try again later." }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <>
      {/* Floating Action Button */}
      {!isOpen && (
        <button
          onClick={() => { setIsOpen(true); initChat(); }}
          className="fixed bottom-6 right-6 z-50 bg-emerald-600 text-white p-4 rounded-full shadow-xl hover:bg-emerald-700 transition-all hover:scale-110 active:scale-95 group"
          aria-label="Open Support Chat"
        >
          <MessageCircle size={28} />
          <span className="absolute right-0 top-0 flex h-3 w-3 -mt-1 -mr-1">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500 border-2 border-white"></span>
          </span>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-[350px] md:w-[380px] h-[500px] max-h-[80vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in slide-in-from-bottom-5 fade-in duration-300 font-sans">
          {/* Header */}
          <div className="bg-slate-900 p-4 flex items-center justify-between text-white shrink-0 shadow-md relative z-10">
            <div className="flex items-center gap-3">
              <div className="bg-emerald-500/20 p-2 rounded-lg border border-emerald-500/30">
                <Bot size={20} className="text-emerald-400" />
              </div>
              <div>
                <h3 className="font-bold text-sm">Survey Assistant</h3>
                <p className="text-[10px] text-emerald-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                  Online
                </p>
              </div>
            </div>
            <button 
                onClick={() => setIsOpen(false)}
                className="p-1.5 hover:bg-white/10 rounded-lg transition-colors text-slate-400 hover:text-white"
            >
              <X size={18} />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-grow overflow-y-auto p-4 space-y-4 bg-slate-50 scroll-smooth">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-2xl p-3 text-sm shadow-sm leading-relaxed ${
                  msg.role === 'user' 
                    ? 'bg-emerald-600 text-white rounded-br-none' 
                    : 'bg-white text-slate-700 border border-slate-200 rounded-bl-none'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                 <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-none p-3 shadow-sm flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce"></span>
                 </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <form onSubmit={handleSend} className="p-3 bg-white border-t border-slate-100 shrink-0">
            <div className="relative flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about earnings, withdrawals..."
                className="flex-grow bg-slate-100 border-none rounded-xl py-3 pl-4 pr-12 text-sm focus:ring-2 focus:ring-emerald-500 outline-none text-slate-800 placeholder:text-slate-400"
              />
              <button 
                type="submit" 
                disabled={!input.trim() || isTyping}
                className="absolute right-2 p-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 disabled:bg-slate-300 transition-colors shadow-sm"
              >
                {isTyping ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              </button>
            </div>
            <div className="text-center mt-2">
                <p className="text-[10px] text-slate-400 font-medium">Powered by Gemini AI</p>
            </div>
          </form>
        </div>
      )}
    </>
  );
}