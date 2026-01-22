import { useState, useEffect } from 'react';

export interface Position {
    symbol: string;
    quantity: number;
    avgPrice: number;
}

export interface Portfolio {
    balance: number;
    holdings: Position[];
}

const INITIAL_BALANCE = 100000; // ₹1 Lakh

export const usePaperTrading = () => {
    const [portfolio, setPortfolio] = useState<Portfolio>(() => {
        const saved = localStorage.getItem('marketverse_portfolio');
        return saved ? JSON.parse(saved) : { balance: INITIAL_BALANCE, holdings: [] };
    });

    useEffect(() => {
        localStorage.setItem('marketverse_portfolio', JSON.stringify(portfolio));
    }, [portfolio]);

    const buyStock = (symbol: string, price: number, quantity: number) => {
        const cost = price * quantity;
        if (cost > portfolio.balance) {
            return { success: false, message: "Insufficient Funds" };
        }

        setPortfolio(prev => {
            const existing = prev.holdings.find(h => h.symbol === symbol);
            let newHoldings;

            if (existing) {
                // Update average price
                const totalCost = (existing.avgPrice * existing.quantity) + cost;
                const totalQty = existing.quantity + quantity;
                const newAvg = totalCost / totalQty;

                newHoldings = prev.holdings.map(h =>
                    h.symbol === symbol ? { ...h, quantity: totalQty, avgPrice: newAvg } : h
                );
            } else {
                newHoldings = [...prev.holdings, { symbol, quantity, avgPrice: price }];
            }

            return {
                balance: prev.balance - cost,
                holdings: newHoldings
            };
        });
        return { success: true, message: `Bought ${quantity} ${symbol}` };
    };

    const sellStock = (symbol: string, price: number, quantity: number) => {
        const existing = portfolio.holdings.find(h => h.symbol === symbol);
        if (!existing || existing.quantity < quantity) {
            return { success: false, message: "Insufficient Holdings" };
        }

        const revenue = price * quantity;

        setPortfolio(prev => {
            let newHoldings;
            if (existing.quantity === quantity) {
                newHoldings = prev.holdings.filter(h => h.symbol !== symbol);
            } else {
                newHoldings = prev.holdings.map(h =>
                    h.symbol === symbol ? { ...h, quantity: h.quantity - quantity } : h
                );
            }

            return {
                balance: prev.balance + revenue,
                holdings: newHoldings
            };
        });
        return { success: true, message: `Sold ${quantity} ${symbol}` };
    };

    const resetPortfolio = () => {
        setPortfolio({ balance: INITIAL_BALANCE, holdings: [] });
    };

    return { portfolio, buyStock, sellStock, resetPortfolio };
};
