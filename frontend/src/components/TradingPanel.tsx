import { useState } from 'react';
import { usePaperTrading } from '../hooks/usePaperTrading';
import { Wallet } from 'lucide-react';

export const TradingPanel = ({ symbol, price }: { symbol: string, price: number }) => {
    const { portfolio, buyStock, sellStock } = usePaperTrading();
    const [qty, setQty] = useState(1);
    const [msg, setMsg] = useState("");

    const handleBuy = () => {
        const res = buyStock(symbol, price, qty);
        setMsg(res.message);
        setTimeout(() => setMsg(""), 3000);
    };

    const handleSell = () => {
        const res = sellStock(symbol, price, qty);
        setMsg(res.message);
        setTimeout(() => setMsg(""), 3000);
    };

    const currentHolding = portfolio.holdings.find(h => h.symbol === symbol);

    return (
        <div className="bg-black/40 p-4 rounded-lg border border-white/5 mt-6">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Wallet className="w-5 h-5 text-yellow-500" /> Paper Trading
            </h3>

            <div className="flex justify-between text-sm text-gray-400 mb-4">
                <span>Balance: ₹{portfolio.balance.toFixed(2)}</span>
                <span>Holding: {currentHolding?.quantity || 0}</span>
            </div>

            <div className="flex gap-2 items-center mb-4">
                <label className="text-sm">Qty:</label>
                <input
                    type="number"
                    min="1"
                    value={qty}
                    onChange={(e) => setQty(parseInt(e.target.value) || 1)}
                    className="bg-zinc-800 border border-zinc-600 rounded px-2 py-1 w-20 text-white text-center"
                />
            </div>

            <div className="grid grid-cols-2 gap-3">
                <button
                    onClick={handleBuy}
                    className="bg-emerald-600 hover:bg-emerald-500 py-2 rounded font-bold text-sm"
                >
                    BUY @ ₹{price}
                </button>
                <button
                    onClick={handleSell}
                    className="bg-rose-600 hover:bg-rose-500 py-2 rounded font-bold text-sm"
                >
                    SELL @ ₹{price}
                </button>
            </div>

            {msg && (
                <div className={`mt-3 text-center text-xs font-bold ${msg.includes("Sold") || msg.includes("Bought") ? "text-green-400" : "text-red-400"}`}>
                    {msg}
                </div>
            )}
        </div>
    );
};
