import { useState, useRef, useEffect } from 'react';
import { Send, X, Bot } from 'lucide-react';

interface Message {
    id: number;
    text: string;
    sender: 'user' | 'bot';
}

export const ChatWidget = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        { id: 1, text: "Hi! I'm MarketBot. Ask me about stock trends or sentiment.", sender: 'bot' }
    ]);
    const [input, setInput] = useState("");
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [messages]);

    const handleSend = () => {
        if (!input.trim()) return;

        const userMsg: Message = { id: Date.now(), text: input, sender: 'user' };
        setMessages(prev => [...prev, userMsg]);
        setInput("");

        // Simulated AI Response
        setTimeout(() => {
            let botText = "I'm analyzing the market...";
            const lowerInput = input.toLowerCase();

            if (lowerInput.includes("reliance")) {
                botText = "Reliance is showing strong bullish signals based on recent news and RSI indicators.";
            } else if (lowerInput.includes("tcs")) {
                botText = "TCS is consolidating. Technicals suggest a HOLD. Sentiment is neutral.";
            } else if (lowerInput.includes("buy")) {
                botText = "My analysis suggests looking at banking stocks like HDFC Bank which are currently undervalued.";
            } else if (lowerInput.includes("sentiment")) {
                botText = "Overall market sentiment is positive today, driven by strong earnings reports.";
            } else {
                botText = "I see. I'm focusing on Indian markets. Try asking about specific NSE stocks or trends.";
            }

            setMessages(prev => [...prev, { id: Date.now() + 1, text: botText, sender: 'bot' }]);
        }, 1000);
    };

    return (
        <div className="fixed bottom-6 right-6 z-50 pointer-events-auto">
            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white p-4 rounded-full shadow-lg shadow-emerald-500/20 transition-all hover:scale-110"
                >
                    <Bot className="w-6 h-6" />
                </button>
            )}

            {isOpen && (
                <div className="bg-zinc-900 border border-zinc-700 rounded-2xl w-80 shadow-2xl overflow-hidden flex flex-col h-96 animate-in slide-in-from-bottom-10 fade-in duration-300">
                    <div className="bg-emerald-600 p-4 flex justify-between items-center text-white">
                        <div className="flex items-center gap-2">
                            <Bot className="w-5 h-5" />
                            <span className="font-bold">MarketBot AI</span>
                        </div>
                        <button onClick={() => setIsOpen(false)}><X className="w-4 h-4" /></button>
                    </div>

                    <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-black/50">
                        {messages.map(msg => (
                            <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[80%] p-2 rounded-lg text-sm ${msg.sender === 'user'
                                    ? 'bg-emerald-600 text-white rounded-br-none'
                                    : 'bg-zinc-800 text-gray-200 rounded-bl-none'
                                    }`}>
                                    {msg.text}
                                </div>
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                    </div>

                    <div className="p-3 bg-zinc-800 flex gap-2">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                            placeholder="Ask about stocks..."
                            className="flex-1 bg-black/50 border border-zinc-600 rounded px-3 text-sm focus:outline-none focus:border-emerald-500 text-white"
                        />
                        <button onClick={handleSend} className="text-emerald-500 hover:text-white">
                            <Send className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};
