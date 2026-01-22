import { useState, useEffect, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { XR, createXRStore } from '@react-three/xr';

const store = createXRStore();
import { Experience } from './components/Experience';
import { GestureController } from './components/GestureController';
import { AnalyticsPanel } from './components/AnalyticsPanel';
import { PortfolioWidget } from './components/PortfolioWidget';
import { ChatWidget } from './components/ChatWidget';
import { Loader2, IndianRupee, BarChart3 } from 'lucide-react';
import axios from 'axios';

interface StockData {
  symbol: string;
  price: number;
  change: number;
  percent_change: number;
  volume: number;
  company: string;
}

// Utility to format Indian Currency and Numbers
const formatIndianCurrency = (num: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2
  }).format(num);
};

const formatIndianNumber = (num: number) => {
  if (num >= 10000000) {
    return (num / 10000000).toFixed(2) + " Cr";
  }
  if (num >= 100000) {
    return (num / 100000).toFixed(2) + " L";
  }
  return num.toLocaleString('en-IN');
};

function App() {
  const [stocks, setStocks] = useState<StockData[]>([]);
  const [selectedStock, setSelectedStock] = useState<StockData | null>(null);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStocks = async () => {
      try {
        const res = await axios.get("http://localhost:8000/api/stocks");
        if (res.data && res.data.data) {
          setStocks(res.data.data);
        }
      } catch (error) {
        console.error("Failed to fetch stocks", error);
        // Fallback dummy data if backend fails
        setStocks([
          { symbol: "RELIANCE", company: "Reliance Industries", price: 2900, change: 15, percent_change: 0.5, volume: 5000000 },
          { symbol: "TCS", company: "Tata Consultancy Svcs", price: 3800, change: -10, percent_change: -0.2, volume: 2000000 }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchStocks();
    const interval = setInterval(fetchStocks, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden font-sans text-white">
      {/* 3D Scene Layer */}
      <div className="absolute inset-0 z-0">
        <Canvas>
          <PerspectiveCamera makeDefault position={[0, 0, 10]} />

          // ... inside Canvas
          <XR store={store}>
            <Suspense fallback={null}>
              <Experience stocks={stocks} onSelect={setSelectedStock} />
            </Suspense>
            <OrbitControls enableZoom={true} autoRotate autoRotateSpeed={0.5} />
            <GestureController />
          </XR>
        </Canvas>
      </div>

      {/* UI Overlay */}
      <div className="absolute inset-0 z-10 pointer-events-none p-8 flex flex-col justify-between">

        {/* Header */}
        <header className="flex justify-between items-center pointer-events-auto">
          <div>
            <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-orange-400 via-white to-green-500">
              MARKET<span className="text-white">VERSE</span>
            </h1>
            <p className="text-gray-400 text-sm tracking-widest flex items-center gap-2">
              <IndianRupee className="w-3 h-3" /> INDIAN MARKETS • REAL-TIME
            </p>
          </div>
          {loading && <Loader2 className="animate-spin text-white w-8 h-8" />}
        </header>

        <PortfolioWidget />
        <ChatWidget />

        {/* Selected Stock Details */}
        {selectedStock && (
          <div className="pointer-events-auto bg-zinc-900/80 backdrop-blur-xl border border-zinc-700/50 p-6 rounded-xl max-w-sm ml-auto animate-in slide-in-from-right duration-300 shadow-2xl">
            <h2 className="text-3xl font-bold mb-1">{selectedStock.symbol}</h2>
            <p className="text-gray-400 mb-4">{selectedStock.company}</p>

            <div className="flex justify-between items-end mb-4">
              <div className="text-5xl font-mono tracking-tighter">
                {formatIndianCurrency(selectedStock.price)}
              </div>
            </div>

            <div className={`text-xl font-bold mb-6 flex items-center gap-2 ${selectedStock.percent_change >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
              <span className="bg-white/10 px-2 py-1 rounded text-sm">
                {selectedStock.percent_change > 0 ? "+" : ""}{selectedStock.percent_change.toFixed(2)}%
              </span>
              <span className="text-lg">
                {selectedStock.change > 0 ? "+" : ""}{selectedStock.change.toFixed(2)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm text-gray-400 border-t border-white/10 pt-4">
              <div>
                <span className="block text-xs uppercase tracking-wider mb-1 text-gray-500">Volume</span>
                <span className="text-white font-mono text-lg">{formatIndianNumber(selectedStock.volume)}</span>
              </div>
              <div>
                <span className="block text-xs uppercase tracking-wider mb-1 text-gray-500">Signal</span>
                <span className={`font-bold tracking-wide ${selectedStock.percent_change >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                  {selectedStock.percent_change >= 0 ? "BULLISH" : "BEARISH"}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 mt-6">
              <button
                onClick={() => setShowAnalytics(true)}
                className="py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded transition-colors text-sm tracking-widest flex items-center justify-center gap-2"
              >
                <BarChart3 className="w-4 h-4" /> ANALYZE
              </button>
              <button
                onClick={() => setSelectedStock(null)}
                className="py-3 bg-white hover:bg-gray-200 text-black font-bold rounded translation-colors text-sm tracking-widest"
              >
                CLOSE
              </button>
            </div>
          </div>
        )}

        {/* Analytics Modal */}
        {showAnalytics && selectedStock && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 pointer-events-auto">
            <AnalyticsPanel
              symbol={selectedStock.symbol}
              onClose={() => setShowAnalytics(false)}
            />
          </div>
        )}

        {/* Footer / Instructions */}
        <div className="pointer-events-auto text-center pb-4 text-zinc-500 text-xs">
          <p className="tracking-[0.2em] mb-2 uppercase">Interactive 3D Analytics Platform</p>
          <p>DRAG TO ROTATE • SCROLL TO ZOOM • USE HAND GESTURES</p>
          <button onClick={() => store.enterVR()} className="mt-2 text-[10px] border border-zinc-700 px-2 py-1 rounded hover:bg-white hover:text-black transition-colors">
            ENTER VR MODE
          </button>
        </div>

      </div>
    </div>
  );
}

export default App;
