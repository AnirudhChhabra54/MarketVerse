import { useEffect, useState } from 'react';
import { TrendingUp } from 'lucide-react';

interface NewsItem {
    symbol: string;
    title: string;
    sentiment: string;
}

export const NewsTicker = () => {
    const [news, setNews] = useState<NewsItem[]>([]);

    useEffect(() => {
        // Mocking aggregated news for the ticker to avoid spamming the API for every stock.
        // In a real production app, this would fetch from a dedicated "Market News" endpoint.
        const mockNews = [
            { symbol: "RELIANCE", title: "Reliance Industries plans massive expanison in Green Energy sector", sentiment: "positive" },
            { symbol: "TCS", title: "TCS bags multi-million dollar deal with UK Government", sentiment: "positive" },
            { symbol: "HDFCBANK", title: "HDFC Bank quarterly results show 15% growth in net profit", sentiment: "positive" },
            { symbol: "INFY", title: "Infosys guidance cut worries investors, stock down 2%", sentiment: "negative" },
            { symbol: "TATAMOTORS", title: "Tata Motors EV sales surge by 50% YoY", sentiment: "positive" },
            { symbol: "ADANIENT", title: "Adani Enterprises seeks new funding for infrastructure projects", sentiment: "neutral" },
            { symbol: "WIPRO", title: "Wipro CEO discusses AI strategy for the upcoming fiscal", sentiment: "positive" },
        ];
        setNews(mockNews);
    }, []);

    return (
        <div className="fixed bottom-0 left-0 right-0 bg-black/80 backdrop-blur-md border-t border-white/10 h-10 flex items-center overflow-hidden z-20 pointer-events-none">
            <div className="bg-emerald-600 h-full px-4 flex items-center font-bold text-xs tracking-widest shrink-0">
                <TrendingUp className="w-3 h-3 mr-2" /> LIVE NEWS
            </div>

            <div className="flex whitespace-nowrap animate-ticker">
                {/* Duplicated for seamless loop */}
                {[...news, ...news, ...news].map((item, i) => (
                    <div key={i} className="mx-6 flex items-center text-sm">
                        <span className="font-bold text-gray-400 mr-2">{item.symbol}:</span>
                        <span className={item.sentiment === 'positive' ? 'text-white' : item.sentiment === 'negative' ? 'text-red-300' : 'text-gray-300'}>
                            {item.title}
                        </span>
                        <span className="mx-4 text-gray-600">•</span>
                    </div>
                ))}
            </div>
        </div>
    );
};
