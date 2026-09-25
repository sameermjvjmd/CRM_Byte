import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Bot, User, Sparkles, Loader2, Maximize2, Minimize2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useCopilot } from '../../context/CopilotContext';
import api from '../../api/api';

const CopilotDrawer = () => {
    const { isOpen, setIsOpen, messages, addMessage, contextData } = useCopilot();
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages, isLoading]);

    if (!isOpen) return null;

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage = input.trim();
        setInput('');
        addMessage({ role: 'user', content: userMessage });
        setIsLoading(true);

        try {
            const response = await api.post('/copilot/chat', {
                prompt: userMessage,
                contextData: JSON.stringify(contextData || {})
            });
            
            addMessage({ 
                role: 'assistant', 
                content: response.data.response || 'I am sorry, I could not process that request.' 
            });
        } catch (error) {
            console.error('Copilot Error:', error);
            addMessage({ 
                role: 'assistant', 
                content: '⚠️ An error occurred while communicating with the AI Copilot. Please try again later.' 
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleQuickPrompt = (prompt: string) => {
        setInput(prompt);
    };

    return (
        <div className={`fixed top-0 right-0 h-screen bg-white shadow-2xl z-50 flex flex-col border-l border-slate-200 transition-all duration-300 ${isExpanded ? 'w-1/2' : 'w-[400px]'}`}>
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-white">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-indigo-600 rounded-lg shadow-sm">
                        <Sparkles size={18} className="text-white" />
                    </div>
                    <div>
                        <h2 className="font-bold text-slate-900">AI Copilot</h2>
                        <p className="text-[10px] uppercase tracking-wider font-bold text-indigo-600">Powered by Gemini</p>
                    </div>
                </div>
                <div className="flex items-center gap-1">
                    <button onClick={() => setIsExpanded(!isExpanded)} className="p-2 hover:bg-slate-200 rounded-lg text-slate-500 transition-colors">
                        {isExpanded ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
                    </button>
                    <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-slate-200 rounded-lg text-slate-500 transition-colors">
                        <X size={18} />
                    </button>
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-4 bg-slate-50 space-y-4">
                {messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center px-6">
                        <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mb-4">
                            <Bot size={32} className="text-indigo-600" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 mb-2">How can I help you today?</h3>
                        <p className="text-sm text-slate-500 mb-6">
                            I am context-aware. I know what page you are on and can help you summarize data, draft emails, or analyze trends.
                        </p>
                        <div className="w-full space-y-2">
                            <button onClick={() => handleQuickPrompt("Summarize the current page")} className="w-full text-left p-3 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:border-indigo-300 hover:text-indigo-600 transition-colors">
                                📝 Summarize the current page
                            </button>
                            <button onClick={() => handleQuickPrompt("Draft a follow-up email")} className="w-full text-left p-3 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:border-indigo-300 hover:text-indigo-600 transition-colors">
                                ✉️ Draft a follow-up email
                            </button>
                            <button onClick={() => handleQuickPrompt("What are the next best actions?")} className="w-full text-left p-3 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:border-indigo-300 hover:text-indigo-600 transition-colors">
                                🎯 What are the next best actions?
                            </button>
                        </div>
                    </div>
                ) : (
                    messages.map((msg) => (
                        <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-slate-900' : 'bg-indigo-600'}`}>
                                {msg.role === 'user' ? <User size={16} className="text-white" /> : <Bot size={16} className="text-white" />}
                            </div>
                            <div className={`max-w-[85%] rounded-2xl p-4 ${msg.role === 'user' ? 'bg-slate-900 text-white rounded-tr-none' : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-sm'}`}>
                                {msg.role === 'user' ? (
                                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                                ) : (
                                    <div className="prose prose-sm prose-slate max-w-none prose-p:leading-relaxed prose-pre:bg-slate-800 prose-pre:text-slate-50">
                                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                            {msg.content}
                                        </ReactMarkdown>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                )}
                {isLoading && (
                    <div className="flex gap-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center flex-shrink-0">
                            <Bot size={16} className="text-white" />
                        </div>
                        <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-none p-4 shadow-sm flex items-center gap-2">
                            <Loader2 size={16} className="text-indigo-600 animate-spin" />
                            <span className="text-sm text-slate-500 font-medium">Thinking...</span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-slate-100">
                <div className="relative flex items-center">
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSend();
                            }
                        }}
                        placeholder="Ask Copilot anything..."
                        className="w-full resize-none bg-slate-50 border border-slate-200 rounded-xl py-3 pl-4 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all max-h-32"
                        rows={1}
                        style={{ minHeight: '52px' }}
                    />
                    <button
                        onClick={handleSend}
                        disabled={!input.trim() || isLoading}
                        className="absolute right-2 p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:hover:bg-indigo-600 transition-colors"
                    >
                        <Send size={16} />
                    </button>
                </div>
                <p className="text-[10px] text-center text-slate-400 mt-2">
                    AI can make mistakes. Verify important information.
                </p>
            </div>
        </div>
    );
};

export default CopilotDrawer;
