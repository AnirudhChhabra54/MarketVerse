import { useEffect, useState } from 'react';
import axios from 'axios';
import { XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Loader2, TrendingUp, TrendingDown } from 'lucide-react';
import { NewsPanel } from './NewsPanel';
import { TradingPanel } from './TradingPanel';

interface AnalyticsData {
    symbol: string;
    price: number;
    indicators: {
        rsi: number;
        sma20: number;
        sma50: number;
    };
    prediction: {
        signal: string;
        score: number;
        summary: string;
    };
    history: { date: string; price: number }[];
}

export const AnalyticsPanel = ({ symbol, onClose }: { symbol: string, onClose: () => void }) => {
    const [data, setData] = useState<AnalyticsData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const res = await axios.get(`http://localhost:8000/api/analytics/${symbol}`);
                setData(res.data);
            } catch (error) {
                console.error("Failed to fetch analytics", error);
            } finally {
                setLoading(false);
            }
        };
        fetchAnalytics();
    }, [symbol]);

    if (loading) {
        return (
            <div className="flex items-center justify-center p-12">
                <Loader2 className="w-8 h-8 animate-spin text-white" />
            </div>
        );
    }

    if (!data) return <div className="p-4 text-red-500">Failed to load data</div>;

    const isBullish = data.prediction.score > 50;
    const signalColor = data.prediction.signal.includes("BUY") ? "text-emerald-400" :
        data.prediction.signal.includes("SELL") ? "text-rose-400" : "text-yellow-400";

    return (
        <div className="bg-zinc-900/95 backdrop-blur-xl border border-zinc-700/50 p-6 rounded-xl w-full max-w-2xl animate-in fade-in zoom-in duration-300 shadow-2xl overflow-y-auto max-h-[90vh]">
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h2 className="text-3xl font-bold">{data.symbol} Analytics</h2>
                    <p className="text-gray-400 text-sm">AI-Powered Predictive Analysis</p>
                </div>
                <button onClick={onClose} className="text-white hover:text-gray-300 pb-2 font-bold text-xl">✕</button>
            </div>

            <div className="grid grid-cols-3 gap-6 mb-8">
                {/* Signal Card */}
                <div className="bg-black/40 p-4 rounded-lg border border-white/5 text-center">
                    <p className="text-xs uppercase text-gray-500 mb-1">AI Recommendation</p>
                    <div className={`text-2xl font-black ${signalColor} tracking-wider`}>
                        {data.prediction.signal}
                    </div>
                    <div className="text-xs text-gray-400 mt-2">{data.prediction.summary}</div>
                </div>

                {/* Score Card */}
                <div className="bg-black/40 p-4 rounded-lg border border-white/5 text-center">
                    <p className="text-xs uppercase text-gray-500 mb-1">Confidence Score</p>
                    <div className="text-3xl font-mono font-bold text-white">
                        {data.prediction.score}/100
                    </div>
                    <div className="w-full bg-gray-700 h-1 mt-3 rounded-full overflow-hidden">
                        <div
                            className={`h-full ${isBullish ? 'bg-emerald-500' : 'bg-rose-500'}`}
                            style={{ width: `${data.prediction.score}%` }}
                        />
                    </div>
                </div>

                {/* Indicators Card */}
                <div className="bg-black/40 p-4 rounded-lg border border-white/5">
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-xs text-gray-500">RSI (14)</span>
                        <span className={`font-mono font-bold ${data.indicators.rsi > 70 ? 'text-rose-400' : data.indicators.rsi < 30 ? 'text-emerald-400' : 'text-white'}`}>
                            {data.indicators.rsi}
                        </span>
                    </div>
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-xs text-gray-500">SMA (20)</span>
                        <span className="font-mono text-white">{data.indicators.sma20}</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-500">Trend</span>
                        {isBullish ? <TrendingUp className="w-4 h-4 text-emerald-500" /> : <TrendingDown className="w-4 h-4 text-rose-500" />}
                    </div>
                </div>
            </div>

            {/* Chart */}
            <div className="h-64 w-full">
                <p className="text-xs uppercase text-gray-500 mb-4 ml-2">30-Day Price History</p>
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.history}>
                        <defs>
                            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={isBullish ? "#10b981" : "#f43f5e"} stopOpacity={0.3} />
                                <stop offset="95%" stopColor={isBullish ? "#10b981" : "#f43f5e"} stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <XAxis dataKey="date" hide />
                        <YAxis domain={['auto', 'auto']} hide />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#18181b', border: 'none', borderRadius: '8px' }}
                            itemStyle={{ color: '#fff' }}
                        />
                        <Area
                            type="monotone"
                            dataKey="price"
                            stroke={isBullish ? "#10b981" : "#f43f5e"}
                            fillOpacity={1}
                            fill="url(#colorPrice)"
                            strokeWidth={2}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            {/* News Section */}
            <NewsPanel symbol={symbol} />

            {/* Trading Section */}
            <TradingPanel symbol={symbol} price={data.price} />
        </div>
    );
};
