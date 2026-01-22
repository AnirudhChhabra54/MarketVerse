from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import yfinance as yf
import pandas as pd
from typing import List, Dict

app = FastAPI(title="MarketVerse API", description="Real-time 3D Stock Analytics Backend (Indian Market)")

# Enable CORS for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Top Indian Stocks (NSE Tickers)
TICKERS = [
    "RELIANCE.NS", "TCS.NS", "HDFCBANK.NS", "INFY.NS", "ICICIBANK.NS", 
    "SBIN.NS", "BHARTIARTL.NS", "ITC.NS", "LT.NS", "TATAMOTORS.NS", 
    "SUNPHARMA.NS", "ADANIENT.NS", "BAJFINANCE.NS", "MARUTI.NS", "ASIANPAINT.NS",
    "ZOMATO.NS", "WIPRO.NS", "HCLTECH.NS"
]

@app.get("/")
async def read_root():
    return {"message": "Welcome to MarketVerse API (India)"}

@app.get("/api/stocks")
async def get_stocks():
    """
    Fetches real-time stock data for Indian Stocks using yfinance.
    Returns raw numerical data for the frontend to format.
    """
    try:
        data = []
        tickers_str = " ".join(TICKERS)
        stocks = yf.Tickers(tickers_str)
        
        for ticker_symbol in TICKERS:
            try:
                ticker = stocks.tickers[ticker_symbol]
                
                # Fast way to get price: history(period="1d")
                hist = ticker.history(period="1d")
                
                if hist.empty:
                    continue
                    
                current_price = hist['Close'].iloc[-1]
                open_price = hist['Open'].iloc[-1]
                change = current_price - open_price
                percent_change = (change / open_price) * 100
                
                volume = hist['Volume'].iloc[-1]
                
                # We send raw volume, frontend handles formatting (Cr/L)
                
                # Cleanup Symbol name (remove .NS)
                display_symbol = ticker_symbol.replace(".NS", "")

                data.append({
                    "symbol": display_symbol,
                    "company": display_symbol, # Placeholder for speed
                    "price": current_price,
                    "change": change,
                    "percent_change": percent_change,
                    "volume": float(volume) # Send as number
                })
            except Exception as e:
                print(f"Error fetching data for {ticker_symbol}: {e}")
                continue
                
        return {"data": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

def calculate_rsi(data, periods=14):
    delta = data.diff()
    gain = (delta.where(delta > 0, 0)).rolling(window=periods).mean()
    loss = (-delta.where(delta < 0, 0)).rolling(window=periods).mean()
    
    rs = gain / loss
    return 100 - (100 / (1 + rs))

@app.get("/api/analytics/{symbol}")
async def get_analytics(symbol: str):
    """
    Returns historical data and technical analysis for a specific stock.
    """
    try:
        # Re-add .NS if missing for yfinance
        ticker_symbol = symbol if ".NS" in symbol else f"{symbol}.NS"
        ticker = yf.Ticker(ticker_symbol)
        
        # Get 1 year of history
        hist = ticker.history(period="1y")
        
        if hist.empty:
             raise HTTPException(status_code=404, detail="Stock data not found")
        
        # Calculate Indicators
        hist['SMA_20'] = hist['Close'].rolling(window=20).mean()
        hist['SMA_50'] = hist['Close'].rolling(window=50).mean()
        hist['RSI'] = calculate_rsi(hist['Close'])
        
        # Get latest values
        current_price = hist['Close'].iloc[-1]
        latest_rsi = hist['RSI'].iloc[-1]
        latest_sma20 = hist['SMA_20'].iloc[-1]
        latest_sma50 = hist['SMA_50'].iloc[-1]
        
        # Signal Logic
        signal = "HOLD"
        score = 50 # Neutral score (0-100)
        
        # Simple Strategy
        if latest_rsi < 30:
            signal = "BUY"
            score += 20
        elif latest_rsi > 70:
            signal = "SELL"
            score -= 20
            
        if current_price > latest_sma20:
             score += 10 # Bullish trend
        else:
             score -= 10 # Bearish trend

        if latest_sma20 > latest_sma50:
             score += 10 # Golden Cross territory
        
        # Refine Signal
        if score >= 75: signal = "STRONG BUY"
        elif score >= 60: signal = "BUY"
        elif score <= 25: signal = "STRONG SELL"
        elif score <= 40: signal = "SELL"
        
        # Prepare historical data for chart (last 30 days)
        last_30_days = hist.tail(30).reset_index()
        chart_data = []
        for _, row in last_30_days.iterrows():
            chart_data.append({
                "date": row['Date'].strftime("%Y-%m-%d"),
                "price": round(row['Close'], 2)
            })
            
        return {
            "symbol": symbol.replace(".NS", ""),
            "price": round(current_price, 2),
            "indicators": {
                "rsi": round(latest_rsi, 2),
                "sma20": round(latest_sma20, 2),
                "sma50": round(latest_sma50, 2)
            },
            "prediction": {
                "signal": signal,
                "score": score,
                "summary": f"RSI is {round(latest_rsi, 1)} and Price is {'above' if current_price > latest_sma20 else 'below'} 20-day SMA."
            },
            "history": chart_data
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# News & Sentiment Logic
import feedparser
from textblob import TextBlob
import urllib.parse

@app.get("/api/news/{symbol}")
async def get_news_sentiment(symbol: str):
    """
    Fetches news from Google News RSS and calculates average sentiment.
    """
    try:
        # Clean symbol for search (remove .NS, add 'stock news')
        search_query = f"{symbol.replace('.NS', '')} stock news india"
        encoded_query = urllib.parse.quote(search_query)
        rss_url = f"https://news.google.com/rss/search?q={encoded_query}&hl=en-IN&gl=IN&ceid=IN:en"
        
        feed = feedparser.parse(rss_url)
        
        articles = []
        total_sentiment = 0
        count = 0
        
        # Process top 5 entries
        for entry in feed.entries[:5]:
            title = entry.title
            link = entry.link
            pubDate = entry.published
            
            # Sentiment Analysis
            blob = TextBlob(title)
            sentiment_score = blob.sentiment.polarity # -1.0 to 1.0
            
            # Map score to label
            sentiment_label = "Neutral"
            if sentiment_score > 0.1: sentiment_label = "Positive"
            if sentiment_score < -0.1: sentiment_label = "Negative"
            
            total_sentiment += sentiment_score
            count += 1
            
            articles.append({
                "title": title,
                "link": link,
                "date": pubDate,
                "sentiment": sentiment_label,
                "score": round(sentiment_score, 2)
            })
            
        avg_sentiment = total_sentiment / count if count > 0 else 0
        mood = "NEUTRAL"
        if avg_sentiment > 0.1: mood = "BULLISH"
        if avg_sentiment < -0.1: mood = "BEARISH"
        
        return {
            "symbol": symbol,
            "mood": mood,
            "avg_sentiment_score": round(avg_sentiment, 2),
            "articles": articles
        }

    except Exception as e:
        print(f"News error: {e}")
        # Return fallback if RSS fails
        return {
             "symbol": symbol,
             "mood": "NEUTRAL (Offline)",
             "avg_sentiment_score": 0,
             "articles": []
        }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

