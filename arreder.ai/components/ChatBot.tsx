import React, { useState, useRef, useEffect } from 'react';
import { Language, Theme, AppPhase } from '../types';
import { chatWithArredo } from '../services/geminiService';
import { MessageCircle, X, Send, User, Bot, Sparkles } from 'lucide-react';

interface ChatBotProps {
  language: Language;
  theme: Theme;
  phase: AppPhase;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  triggerHelp: number;
}

interface Message {
  role: 'user' | 'model';
  text: string;
}

const ChatBot: React.FC<ChatBotProps> = ({ language, theme, phase, isOpen, setIsOpen, triggerHelp }) => {
  const [messages, setMessages] = useState<Message[]>([
    { 
      role: 'model', 
      text: language === 'IT' ? 'Ciao! Sono Arredo.io. Posso aiutarti a progettare la tua stanza ideale?' : 'Hi! I am Arredo.io. Can I help you design your ideal room?' 
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages, isOpen]);

  // Handle Help Trigger
  useEffect(() => {
    if (triggerHelp > 0) {
        const helpMsg = language === 'IT' 
            ? "Certamente! Aiutiamoci a creare una descrizione perfetta per il generatore. Che tipo di atmosfera hai in mente? (es. Calda, Minimal, Industriale...)" 
            : "Sure! Let's craft the perfect description for the generator. What kind of vibe do you have in mind? (e.g. Warm, Minimal, Industrial...)";
        
        setMessages(prev => [...prev, { role: 'model', text: helpMsg }]);
    }
  }, [triggerHelp, language]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userMsg: Message = { role: 'user', text: inputValue };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    const context = `User is currently in ${phase} phase. ${triggerHelp > 0 ? "USER IS ASKING FOR HELP WRITING A PROMPT." : ""}`;
    
    // Prepare history for API
    const history = messages.map(m => ({role: m.role, text: m.text}));

    const responseText = await chatWithArredo(history, userMsg.text, language, context);
    
    setMessages(prev => [...prev, { role: 'model', text: responseText || "Error" }]);
    setIsTyping(false);
  };

  const renderMessageText = (text: string) => {
    // Split by **text** to find bold parts
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={index} className="font-bold text-indigo-200">{part.slice(2, -2)}</strong>;
      }
      return <span key={index}>{part}</span>;
    });
  };

  const getBgClass = () => {
    if (theme === 'deepBlue') return 'bg-slate-800 border-slate-700';
    return 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700';
  };

  return (
    <>
      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-6 right-6 z-50 p-4 rounded-full shadow-lg transition-transform hover:scale-110 active:scale-95
          ${theme === 'deepBlue' ? 'bg-blue-600 text-white shadow-blue-900/50' : 'bg-indigo-600 text-white shadow-indigo-900/20'}
        `}
      >
        {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className={`fixed bottom-24 right-6 z-50 w-80 sm:w-96 h-[500px] rounded-2xl shadow-2xl flex flex-col border overflow-hidden animate-slide-up ${getBgClass()}`}>
          
          {/* Header */}
          <div className={`p-4 border-b flex items-center gap-2
            ${theme === 'deepBlue' ? 'bg-blue-900/50 border-slate-700' : 'bg-indigo-600 text-white border-transparent'}
          `}>
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
              {triggerHelp > 0 ? <Sparkles size={20} className="text-white animate-pulse" /> : <Bot size={20} className="text-white" />}
            </div>
            <div>
              <h3 className="font-bold text-white text-sm">Arredo.io</h3>
              <p className="text-xs text-white/70">{language === 'IT' ? 'Online' : 'Online'}</p>
            </div>
          </div>

          {/* Messages */}
          <div className={`flex-1 overflow-y-auto p-4 space-y-4 ${theme === 'deepBlue' ? 'bg-slate-900' : 'bg-gray-50 dark:bg-gray-900'}`}>
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                 <div className={`max-w-[80%] p-3 rounded-2xl text-sm
                    ${m.role === 'user' 
                      ? 'bg-indigo-600 text-white rounded-br-none' 
                      : (theme === 'deepBlue' ? 'bg-slate-800 text-slate-200 rounded-bl-none' : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 shadow-sm rounded-bl-none')
                    }
                 `}>
                   {renderMessageText(m.text)}
                 </div>
              </div>
            ))}
            {isTyping && (
               <div className="flex justify-start">
                   <div className={`p-3 rounded-2xl rounded-bl-none text-sm ${theme === 'deepBlue' ? 'bg-slate-800' : 'bg-white dark:bg-gray-800'}`}>
                      <span className="animate-pulse">...</span>
                   </div>
               </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSend} className={`p-3 border-t flex gap-2 ${theme === 'deepBlue' ? 'bg-slate-800 border-slate-700' : 'bg-white dark:bg-gray-800 dark:border-gray-700'}`}>
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={language === 'IT' ? 'Scrivi un messaggio...' : 'Type a message...'}
              className={`flex-1 px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500
                ${theme === 'deepBlue' 
                   ? 'bg-slate-900 text-white placeholder-slate-500' 
                   : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                }
              `}
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isTyping}
              className="p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send size={18} />
            </button>
          </form>

        </div>
      )}
    </>
  );
};

export default ChatBot;