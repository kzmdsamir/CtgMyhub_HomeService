'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Message {
    id: string;
    text: string;
    sender: 'user' | 'bot';
    timestamp: Date;
    type?: 'text' | 'service_card';
    data?: any;
}

interface QuickReply {
    label: string;
    value: string;
}

export default function ChatWidget() {
    const router = useRouter();
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        {
            id: '1',
            text: '🙏 আসসালামু আলাইকুম! MyCtgHub এ স্বাগতম!',
            sender: 'bot',
            timestamp: new Date(),
        },
        {
            id: '2',
            text: 'আমি আপনার ডিজিটাল সহকারী। চট্টগ্রামের সেরা সার্ভিস প্রদানকারীদের খুঁজে পেতে আমি সাহায্য করব।\n\n✨ কিভাবে সেবা দিতে পারি?',
            sender: 'bot',
            timestamp: new Date(),
        },
    ]);
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const quickReplies: QuickReply[] = [
        { label: '🏠 গৃহস্থালী সেবা', value: 'home services' },
        { label: '⚡ জরুরি সাহায্য', value: 'emergency service' },
        { label: '💡 সকল সেবা দেখুন', value: 'show all services' },
        { label: '🎯 কাছাকাছি খুঁজুন', value: 'find near me' },
        { label: '💰 মূল্য তালিকা', value: 'pricing info' },
        { label: '📞 সাপোর্ট টিম', value: 'contact support' },
    ];

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isOpen]);

    const handleSendMessage = async (text: string) => {
        if (!text.trim()) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            text: text,
            sender: 'user',
            timestamp: new Date(),
        };

        setMessages((prev) => [...prev, userMessage]);
        setInputValue('');
        setIsLoading(true);

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ message: text }),
            });

            const data = await response.json();

            const botMessage: Message = {
                id: (Date.now() + 1).toString(),
                text: data.reply,
                sender: 'bot',
                timestamp: new Date(),
                type: data.type || 'text',
                data: data.data,
            };

            setMessages((prev) => [...prev, botMessage]);
        } catch (error) {
            console.error('Chat error:', error);
            const errorMessage: Message = {
                id: (Date.now() + 1).toString(),
                text: 'দুঃখিত, একটি সমস্যা হয়েছে। দয়া করে পরে আবার চেষ্টা করুন।',
                sender: 'bot',
                timestamp: new Date(),
            };
            setMessages((prev) => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleSendMessage(inputValue);
    };

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end font-sans mb-20 lg:mb-0">
            {/* Chat Window */}
            {isOpen && (
                <div className="mb-4 w-[350px] h-[500px] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden animate-slide-in origin-bottom-right">
                    {/* Header */}
                    <div className="bg-brand-primary p-4 flex items-center justify-between text-white shadow-md">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-xl border border-white/30">
                                🤖
                            </div>
                            <div>
                                <h3 className="font-bold text-sm">MyCtgHub Assistant</h3>
                                <p className="text-[10px] text-white/80 flex items-center gap-1">
                                    <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span> Active Now
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="text-white/80 hover:text-white transition hover:rotate-90 duration-300"
                        >
                            ✕
                        </button>
                    </div>

                    {/* Messages Area */}
                    <div className="flex-1 overflow-y-auto p-4 bg-brand-bg space-y-4 scrollbar-thin scrollbar-thumb-gray-300">
                        {messages.map((msg) => (
                            <div
                                key={msg.id}
                                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                            >
                                <div
                                    className={`max-w-[85%] p-3 rounded-2xl text-sm shadow-sm ${msg.sender === 'user'
                                        ? 'bg-brand-primary text-white rounded-br-none'
                                        : 'bg-white text-brand-text border border-gray-100 rounded-bl-none'
                                        }`}
                                >
                                    {msg.text}
                                </div>

                                {/* Render Service Card if present */}
                                {msg.type === 'service_card' && msg.data && (
                                    <div className="mt-2 w-[85%] bg-white rounded-xl border border-gray-200 shadow-md overflow-hidden animate-slide-in">
                                        <div className="bg-brand-bg p-3 flex items-center gap-3 border-b border-gray-100">
                                            <div className="text-2xl">{msg.data.icon}</div>
                                            <div>
                                                <h4 className="font-bold text-brand-text text-sm">{msg.data.name}</h4>
                                                <p className="text-xs text-gray-500">{msg.data.location || 'Chittagong'}</p>
                                            </div>
                                        </div>
                                        <div className="p-3">
                                            <p className="text-xs text-gray-600 mb-3">{msg.data.description}</p>
                                            <button
                                                onClick={() => {
                                                    const url = `/search?service=${msg.data.id}&area=${encodeURIComponent(msg.data.location || '')}&lat=${msg.data.lat}&lng=${msg.data.lng}`;
                                                    router.push(url);
                                                    setIsOpen(false);
                                                }}
                                                className="w-full bg-brand-accent hover:bg-yellow-500 text-brand-text font-bold py-2 rounded-lg text-xs transition shadow-sm"
                                            >
                                                বুক করুন
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}

                        {isLoading && (
                            <div className="flex justify-start">
                                <div className="bg-white p-3 rounded-2xl rounded-bl-none border border-gray-100 shadow-sm">
                                    <div className="flex gap-1">
                                        <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                        <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                        <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Quick Replies */}
                    {!isLoading && (
                        <div className="px-4 py-2 bg-brand-bg flex gap-2 overflow-x-auto scrollbar-none">
                            {quickReplies.map((qr, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => handleSendMessage(qr.value)}
                                    className="whitespace-nowrap bg-white border border-brand-primary/20 text-brand-primary text-xs px-3 py-1.5 rounded-full hover:bg-brand-primary hover:text-white transition shadow-sm"
                                >
                                    {qr.label}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Input Area */}
                    <form onSubmit={handleSubmit} className="p-3 bg-white border-t border-gray-100">
                        <div className="flex gap-2 items-center">
                            <input
                                type="text"
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                placeholder="আপনার প্রশ্ন লিখুন..."
                                className="flex-1 bg-gray-50 border border-gray-200 rounded-full px-4 py-2.5 focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary text-sm transition"
                            />
                            <button
                                type="submit"
                                disabled={!inputValue.trim() || isLoading}
                                className="bg-brand-primary text-white w-10 h-10 rounded-full flex items-center justify-center hover:bg-brand-secondary transition shadow-md disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 active:scale-95"
                            >
                                ➤
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Toggle Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-14 h-14 bg-brand-primary hover:bg-brand-secondary text-white rounded-full shadow-2xl flex items-center justify-center text-2xl transition-all hover:scale-110 active:scale-95 border-2 border-white"
            >
                {isOpen ? '✕' : '💬'}
            </button>
        </div>
    );
}
