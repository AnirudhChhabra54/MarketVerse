import { useEffect, useState } from 'react';
import axios from 'axios';
import { Loader2, ExternalLink, Smile, Meh, Frown } from 'lucide-react';

interface NewsArticle {
    title: string;
    link: string;
    date: string;
    sentiment: "Positive" | "Negative" | "Neutral";
    score: number;
}

interface NewsData {
    mood: string;
    avg_sentiment_score: number;
    articles: NewsArticle[];
}

export const NewsPanel = ({ symbol }: { symbol: string }) => {
    const [news, setNews] = useState<NewsData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchNews = async () => {
            try {
                const res = await axios.get(`http://localhost:8000/api/news/${symbol}`);
                setNews(res.data);
            } catch (error) {
                console.error("Failed to fetch news", error);
            } finally {
                setLoading(false);
            }
        };
        fetchNews();
    }, [symbol]);

    if (loading) {
        return <div className="p-4 flex justify-center"><Loader2 className="animate-spin text-gray-500" /></div>;
    }

    if (!news) return null;

    return (
        <div className="mt-6 border-t border-white/10 pt-6">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                Latest News & Sentiment
                <span className={`text-xs px-2 py-0.5 rounded border ${news.mood === "BULLISH" ? "border-emerald-500 text-emerald-400 bg-emerald-500/10" :
                        news.mood === "BEARISH" ? "border-rose-500 text-rose-400 bg-rose-500/10" :
                            "border-gray-500 text-gray-400 bg-gray-500/10"
                    }`}>
                    {news.mood}
                </span>
            </h3>

            <div className="space-y-3">
                {news.articles.map((article, idx) => (
                    <div key={idx} className="bg-black/20 p-3 rounded hover:bg-black/40 transition-colors border border-white/5 flex gap-3">
                        <div className="mt-1">
                            {article.sentiment === "Positive" && <Smile className="w-5 h-5 text-emerald-400" />}
                            {article.sentiment === "Negative" && <Frown className="w-5 h-5 text-rose-400" />}
                            {article.sentiment === "Neutral" && <Meh className="w-5 h-5 text-gray-400" />}
                        </div>
                        <div className="flex-1">
                            <a href={article.link} target="_blank" rel="noopener noreferrer" className="text-sm font-medium hover:text-blue-400 block mb-1">
                                {article.title}
                            </a>
                            <div className="flex justify-between text-xs text-gray-500">
                                <span>{new Date(article.date).toLocaleDateString()}</span>
                                <span>Score: {article.score}</span>
                            </div>
                        </div>
                        <ExternalLink className="w-4 h-4 text-gray-600 self-start" />
                    </div>
                ))}
            </div>
        </div>
    );
};
