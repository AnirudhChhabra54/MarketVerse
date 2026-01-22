import { usePaperTrading } from '../hooks/usePaperTrading';
import { Wallet, RefreshCw } from 'lucide-react';

export const PortfolioWidget = () => {
    const { portfolio, resetPortfolio } = usePaperTrading();

    // Calculate P/L requires live prices for held stocks. 
    // For MVP, we just show balance and cost basis.

    return (
        <div className="fixed top-24 right-8 z-20 pointer-events-auto bg-black/60 backdrop-blur-md border border-yellow-500/30 p-4 rounded-xl w-64">
            <div className="flex justify-between items-center mb-2 border-b border-white/10 pb-2">
                <h4 className="text-yellow-500 font-bold flex items-center gap-2">
                    <Wallet className="w-4 h-4" /> MY PORTFOLIO
                </h4>
                <button onClick={resetPortfolio} title="Reset Portfolio">
                    <RefreshCw className="w-3 h-3 text-gray-500 hover:text-white" />
                </button>
            </div>

            <div className="mb-2">
                <span className="text-xs text-gray-400 block">Available Cash</span>
                <span className="text-xl font-mono font-bold">₹{portfolio.balance.toFixed(0)}</span>
            </div>

            {portfolio.holdings.length > 0 ? (
                <div className="space-y-2 max-h-32 overflow-y-auto">
                    {portfolio.holdings.map(h => (
                        <div key={h.symbol} className="flex justify-between text-sm">
                            <span className="font-bold">{h.symbol}</span>
                            <span className="text-gray-400">{h.quantity} @ ₹{h.avgPrice.toFixed(0)}</span>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-xs text-gray-500 text-center py-2">No active trades</div>
            )}
        </div>
    );
};
