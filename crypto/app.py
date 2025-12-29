from flask import Flask, render_template, jsonify, request
from flask_cors import CORS
from data_fetcher import CryptoDataFetcher
from ml_model import CryptoPricePredictor, SimplePricePredictor
from datetime import datetime, timedelta
import numpy as np

app = Flask(__name__)
CORS(app)

# Initialize data fetcher
data_fetcher = CryptoDataFetcher()

# Cache for trained models
model_cache = {}

@app.route('/')
def index():
    """Serve the main dashboard page."""
    return render_template('index.html')

@app.route('/api/coins', methods=['GET'])
def get_coins():
    """Get list of supported cryptocurrencies."""
    try:
        coins = data_fetcher.get_supported_coins()
        return jsonify({
            'success': True,
            'data': coins
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/price/<coin_id>', methods=['GET'])
def get_price(coin_id):
    """Get current price and historical data for a coin."""
    try:
        # Get current price
        current_data = data_fetcher.get_current_price(coin_id)
        if not current_data:
            return jsonify({
                'success': False,
                'error': 'Failed to fetch current price'
            }), 404
        
        # Get historical data (60 days)
        historical_data = data_fetcher.get_historical_data(coin_id, days=60)
        if not historical_data:
            return jsonify({
                'success': False,
                'error': 'Failed to fetch historical data'
            }), 404
        
        return jsonify({
            'success': True,
            'data': {
                'current': current_data,
                'historical': historical_data
            }
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/predict/<coin_id>', methods=['GET'])
def predict_price(coin_id):
    """Generate price predictions for a coin."""
    try:
        # Get historical data for training
        historical_data = data_fetcher.get_historical_data(coin_id, days=60)
        if not historical_data or not historical_data['prices']:
            return jsonify({
                'success': False,
                'error': 'Insufficient historical data'
            }), 404
        
        prices = historical_data['prices']
        
        # Use simple predictor for faster response (LSTM training can be slow)
        # In production, you'd train LSTM models offline and load them
        use_lstm = request.args.get('use_lstm', 'false').lower() == 'true'
        
        if use_lstm and len(prices) >= 60:
            # Check if model is already trained for this coin
            if coin_id not in model_cache:
                predictor = CryptoPricePredictor(lookback=60, forecast_days=7)
                try:
                    predictor.train(prices, epochs=30, batch_size=16, verbose=0)
                    model_cache[coin_id] = predictor
                except Exception as e:
                    print(f"LSTM training failed: {e}, falling back to simple predictor")
                    use_lstm = False
            
            if use_lstm:
                predictor = model_cache[coin_id]
                try:
                    result = predictor.predict_with_confidence(prices, num_simulations=5)
                    predictions = result['predictions']
                    lower_bound = result['lower_bound']
                    upper_bound = result['upper_bound']
                except Exception as e:
                    print(f"LSTM prediction failed: {e}, falling back to simple predictor")
                    use_lstm = False
        
        if not use_lstm:
            # Use simple predictor as fallback
            simple_predictor = SimplePricePredictor(forecast_days=7)
            predictions = simple_predictor.predict(prices)
            # Create confidence bands (±5%)
            lower_bound = [p * 0.95 for p in predictions]
            upper_bound = [p * 1.05 for p in predictions]
        
        # Generate future dates
        last_date = datetime.strptime(historical_data['dates'][-1], '%Y-%m-%d')
        future_dates = []
        for i in range(1, 8):
            future_date = last_date + timedelta(days=i)
            future_dates.append(future_date.strftime('%Y-%m-%d'))
        
        return jsonify({
            'success': True,
            'data': {
                'dates': future_dates,
                'predictions': predictions,
                'lower_bound': lower_bound,
                'upper_bound': upper_bound,
                'model_type': 'LSTM' if use_lstm else 'Moving Average'
            }
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors."""
    return jsonify({
        'success': False,
        'error': 'Endpoint not found'
    }), 404

@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors."""
    return jsonify({
        'success': False,
        'error': 'Internal server error'
    }), 500

if __name__ == '__main__':
    print("🚀 Starting Crypto Price Prediction App...")
    print("📊 Server running at http://localhost:5000")
    app.run(debug=True, host='0.0.0.0', port=5000)
