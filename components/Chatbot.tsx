import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { getChatbotResponse } from '../services/geminiService';
import { ChatIcon, CloseIcon, SendIcon } from './icons';

const Chatbot: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([
        { id: '1', text: 'Hello! I\'m AquaMind, your AI assistant. Ask me about your usage, leaks, or for savings tips!', sender: 'bot' }
    ]);
    const [userInput, setUserInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(scrollToBottom, [messages]);

    const handleSendMessage = async () => {
        if (userInput.trim() === '' || isLoading) return;

        const newUserMessage: ChatMessage = { id: Date.now().toString(), text: userInput, sender: 'user' };
        setMessages(prev => [...prev, newUserMessage]);
        setUserInput('');
        setIsLoading(true);

        const botResponseText = await getChatbotResponse(userInput, messages);
        const newBotMessage: ChatMessage = { id: (Date.now() + 1).toString(), text: botResponseText, sender: 'bot' };
        
        setMessages(prev => [...prev, newBotMessage]);
        setIsLoading(false);
    };

    return (
        <>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="fixed bottom-6 right-6 bg-aqua-medium text-white p-4 rounded-full shadow-lg hover:bg-aqua-deep transition-all duration-300 z-50 transform hover:scale-110"
                aria-label="Open chatbot"
            >
               {isOpen ? <CloseIcon /> : <ChatIcon />}
            </button>
            
            {isOpen && (
                <div className="fixed bottom-24 right-6 w-80 h-96 bg-white dark:bg-dark-card rounded-2xl shadow-2xl flex flex-col z-50 overflow-hidden animate-fade-in-up">
                    <header className="bg-aqua-deep dark:bg-gray-900 text-white p-4 flex justify-between items-center">
                        <h3 className="font-bold">AquaMind - Your AI Coach</h3>
                    </header>
                    <div className="flex-1 p-4 overflow-y-auto bg-gray-50 dark:bg-gray-800">
                        {messages.map(msg => (
                            <div key={msg.id} className={`flex my-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`px-4 py-2 rounded-2xl max-w-xs ${msg.sender === 'user' ? 'bg-aqua-medium text-white' : 'bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-dark-text'}`}>
                                    {msg.text}
                                </div>
                            </div>
                        ))}
                        {isLoading && (
                            <div className="flex justify-start my-2">
                                <div className="px-4 py-2 rounded-2xl bg-gray-200 dark:bg-gray-600 text-gray-800">
                                    <div className="flex items-center space-x-1">
                                        <div className="w-2 h-2 bg-gray-500 rounded-full animate-pulse"></div>
                                        <div className="w-2 h-2 bg-gray-500 rounded-full animate-pulse delay-75"></div>
                                        <div className="w-2 h-2 bg-gray-500 rounded-full animate-pulse delay-150"></div>
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>
                    <footer className="p-2 border-t border-gray-200 dark:border-gray-700">
                        <div className="flex items-center">
                            <input
                                type="text"
                                value={userInput}
                                onChange={e => setUserInput(e.target.value)}
                                onKeyPress={e => e.key === 'Enter' && handleSendMessage()}
                                placeholder="Ask me anything..."
                                className="w-full px-3 py-2 border-none focus:ring-0 rounded-lg bg-transparent dark:text-dark-text dark:placeholder-gray-500"
                                disabled={isLoading}
                            />
                            <button onClick={handleSendMessage} disabled={isLoading} className="p-2 text-aqua-medium hover:text-aqua-deep disabled:text-gray-300">
                                <SendIcon />
                            </button>
                        </div>
                    </footer>
                </div>
            )}
            <style jsx>{`
                @keyframes fade-in-up {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in-up {
                    animation: fade-in-up 0.3s ease-out;
                }
            `}</style>
        </>
    );
};

export default Chatbot;