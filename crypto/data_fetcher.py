import requests
from datetime import datetime, timedelta
import time
import json

class CryptoDataFetcher:
    """Fetches cryptocurrency data from CoinGecko API with caching."""
    
    def __init__(self):
        self.base_url = "https://api.coingecko.com/api/v3"
        self.cache = {}
        self.cache_duration = 300  # 5 minutes cache
        
    def _is_cache_valid(self, cache_key):
        """Check if cached data is still valid."""
        if cache_key not in self.cache:
            return False
        cache_time, _ = self.cache[cache_key]
        return (time.time() - cache_time) < self.cache_duration
    
    def _get_cached_data(self, cache_key):
        """Get data from cache if valid."""
        if self._is_cache_valid(cache_key):
            _, data = self.cache[cache_key]
            return data
        return None
    
    def _set_cache(self, cache_key, data):
        """Store data in cache."""
        self.cache[cache_key] = (time.time(), data)
    
    def get_supported_coins(self):
        """Get list of supported cryptocurrencies."""
        cache_key = "supported_coins"
        cached_data = self._get_cached_data(cache_key)
        if cached_data:
            return cached_data
        
        try:
            # Popular coins to support
            coins = [
                {"id": "bitcoin", "symbol": "BTC", "name": "Bitcoin"},
                {"id": "ethereum", "symbol": "ETH", "name": "Ethereum"},
                {"id": "cardano", "symbol": "ADA", "name": "Cardano"},
                {"id": "solana", "symbol": "SOL", "name": "Solana"},
                {"id": "ripple", "symbol": "XRP", "name": "Ripple"},
                {"id": "polkadot", "symbol": "DOT", "name": "Polkadot"},
                {"id": "dogecoin", "symbol": "DOGE", "name": "Dogecoin"},
                {"id": "avalanche-2", "symbol": "AVAX", "name": "Avalanche"},
                {"id": "chainlink", "symbol": "LINK", "name": "Chainlink"},
                {"id": "matic-network", "symbol": "MATIC", "name": "Polygon"}
            ]
            self._set_cache(cache_key, coins)
            return coins
        except Exception as e:
            print(f"Error fetching supported coins: {e}")
            return []
    
    def get_current_price(self, coin_id):
        """Get current price and market data for a coin."""
        cache_key = f"price_{coin_id}"
        cached_data = self._get_cached_data(cache_key)
        if cached_data:
            return cached_data
        
        try:
            url = f"{self.base_url}/simple/price"
            params = {
                "ids": coin_id,
                "vs_currencies": "usd",
                "include_24hr_change": "true",
                "include_24hr_vol": "true",
                "include_market_cap": "true"
            }
            response = requests.get(url, params=params, timeout=10)
            response.raise_for_status()
            data = response.json()
            
            if coin_id in data:
                result = {
                    "price": data[coin_id].get("usd", 0),
                    "change_24h": data[coin_id].get("usd_24h_change", 0),
                    "volume_24h": data[coin_id].get("usd_24h_vol", 0),
                    "market_cap": data[coin_id].get("usd_market_cap", 0)
                }
                self._set_cache(cache_key, result)
                return result
            return None
        except Exception as e:
            print(f"Error fetching current price for {coin_id}: {e}")
            return None
    
    def get_historical_data(self, coin_id, days=60):
        """Get historical price data for a coin."""
        cache_key = f"history_{coin_id}_{days}"
        cached_data = self._get_cached_data(cache_key)
        if cached_data:
            return cached_data
        
        try:
            url = f"{self.base_url}/coins/{coin_id}/market_chart"
            params = {
                "vs_currency": "usd",
                "days": days,
                "interval": "daily"
            }
            response = requests.get(url, params=params, timeout=10)
            response.raise_for_status()
            data = response.json()
            
            # Extract prices
            prices = []
            dates = []
            if "prices" in data:
                for timestamp, price in data["prices"]:
                    dates.append(datetime.fromtimestamp(timestamp / 1000).strftime('%Y-%m-%d'))
                    prices.append(price)
            
            result = {
                "dates": dates,
                "prices": prices
            }
            self._set_cache(cache_key, result)
            return result
        except Exception as e:
            print(f"Error fetching historical data for {coin_id}: {e}")
            return None
