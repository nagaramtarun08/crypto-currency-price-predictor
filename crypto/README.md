# 🚀 CryptoPredict - AI-Powered Cryptocurrency Price Prediction

A sophisticated full-stack web application that uses machine learning (LSTM neural networks) to predict cryptocurrency prices. Features a stunning modern UI with real-time price tracking, interactive charts, and 7-day price forecasts.

![Python](https://img.shields.io/badge/Python-3.8+-blue.svg)
![Flask](https://img.shields.io/badge/Flask-3.0.0-green.svg)
![TensorFlow](https://img.shields.io/badge/TensorFlow-2.15.0-orange.svg)
![License](https://img.shields.io/badge/License-MIT-yellow.svg)

## ✨ Features

- 🤖 **Advanced ML Predictions**: LSTM neural network for accurate price forecasting
- 📊 **Real-time Price Tracking**: Live cryptocurrency prices with auto-updates every 30 seconds
- 📈 **Interactive Charts**: Beautiful Chart.js visualizations with historical data and predictions
- 💰 **Multiple Cryptocurrencies**: Support for Bitcoin, Ethereum, Cardano, Solana, and more
- 🎨 **Premium UI/UX**: Modern glassmorphism design with smooth animations
- 📱 **Fully Responsive**: Works seamlessly on desktop, tablet, and mobile devices
- 🔮 **7-Day Forecasts**: Get price predictions for the next week with confidence intervals
- ⚡ **Fast Performance**: Intelligent caching and optimized API calls

## 🛠️ Technology Stack

### Backend
- **Flask**: Lightweight Python web framework
- **TensorFlow/Keras**: Deep learning framework for LSTM models
- **NumPy & Pandas**: Data processing and manipulation
- **Scikit-learn**: Data preprocessing and normalization
- **CoinGecko API**: Real-time cryptocurrency data (free, no API key required)

### Frontend
- **HTML5**: Semantic markup with SEO optimization
- **CSS3**: Modern styling with custom design system
- **JavaScript (ES6+)**: Interactive frontend logic
- **Bootstrap 5**: Responsive grid and components
- **Chart.js**: Beautiful and interactive charts
- **Font Awesome**: Icon library

## 📦 Installation

### Prerequisites
- Python 3.8 or higher
- pip (Python package manager)
- Modern web browser

### Step 1: Clone or Download
```bash
cd c:\Users\ADMIN\OneDrive\Desktop\crypto
```

### Step 2: Install Dependencies
```bash
pip install -r requirements.txt
```

This will install:
- Flask and Flask-CORS
- TensorFlow for machine learning
- NumPy, Pandas, and Scikit-learn for data processing
- Requests for API calls

### Step 3: Run the Application
```bash
python app.py
```

The server will start at `http://localhost:5000`

### Step 4: Open in Browser
Open your web browser and navigate to:
```
http://localhost:5000
```

## 🎯 Usage

1. **Select a Cryptocurrency**: Choose from the dropdown menu (Bitcoin, Ethereum, etc.)
2. **View Current Price**: See live price, 24h change, volume, and market cap
3. **Analyze Historical Data**: Interactive chart shows 60 days of price history
4. **Generate Predictions**: Click "Generate Prediction" to forecast next 7 days
5. **Explore Results**: View predicted prices with confidence intervals

## 📊 API Endpoints

### Get Supported Coins
```
GET /api/coins
```
Returns list of supported cryptocurrencies.

### Get Current Price & Historical Data
```
GET /api/price/<coin_id>
```
Returns current price, market data, and 60 days of historical prices.

### Generate Price Prediction
```
GET /api/predict/<coin_id>?use_lstm=false
```
Generates 7-day price forecast using ML model.

**Parameters:**
- `use_lstm` (optional): Set to `true` for LSTM model (slower but potentially more accurate)

## 🧠 Machine Learning Model

The app uses two prediction approaches:

### 1. LSTM Neural Network (Advanced)
- 3-layer LSTM architecture with dropout regularization
- Trained on 60 days of historical data
- Lookback window: 60 days
- Forecast horizon: 7 days
- Confidence intervals via multiple simulations

### 2. Weighted Moving Average (Fast)
- Fallback method for quick predictions
- Uses exponentially weighted recent prices
- Trend analysis from last 7 days
- ±5% confidence bands

## 🎨 Design Highlights

- **Glassmorphism**: Frosted glass effect cards with backdrop blur
- **Gradient Backgrounds**: Vibrant purple, blue, and teal color schemes
- **Smooth Animations**: Hover effects, transitions, and micro-interactions
- **Dark Mode**: Premium dark theme optimized for crypto trading
- **Modern Typography**: Inter and Outfit fonts from Google Fonts
- **Responsive Layout**: Mobile-first design approach

## 📁 Project Structure

```
crypto/
├── app.py                  # Flask application and API routes
├── ml_model.py            # LSTM model and prediction logic
├── data_fetcher.py        # CoinGecko API integration
├── requirements.txt       # Python dependencies
├── README.md              # This file
├── templates/
│   └── index.html         # Main HTML template
└── static/
    ├── css/
    │   └── style.css      # Premium CSS styling
    └── js/
        └── main.js        # Frontend JavaScript logic
```

## ⚠️ Important Notes

- **Educational Purpose**: Predictions are for educational purposes only, not financial advice
- **API Limitations**: CoinGecko free tier has rate limits (50 calls/minute)
- **Model Accuracy**: Cryptocurrency markets are highly volatile; predictions may not be accurate
- **Training Time**: LSTM training can take 30-60 seconds; use simple predictor for faster results

## 🔧 Configuration

### Change Prediction Parameters
Edit `ml_model.py`:
```python
predictor = CryptoPricePredictor(lookback=60, forecast_days=7)
```

### Adjust Cache Duration
Edit `data_fetcher.py`:
```python
self.cache_duration = 300  # 5 minutes in seconds
```

### Modify Auto-Update Interval
Edit `static/js/main.js`:
```javascript
priceUpdateInterval = setInterval(async () => {
    // Update logic
}, 30000);  // 30 seconds in milliseconds
```

## 🚀 Performance Tips

1. **Use Simple Predictor**: Set `use_lstm=false` for faster predictions
2. **Enable Caching**: Data is cached for 5 minutes to reduce API calls
3. **Train Models Offline**: For production, train LSTM models offline and save them
4. **Optimize Chart Rendering**: Reduce data points for smoother animations

## 🐛 Troubleshooting

### Port Already in Use
If port 5000 is busy, change it in `app.py`:
```python
app.run(debug=True, host='0.0.0.0', port=5001)
```

### TensorFlow Installation Issues
On Windows, you may need Visual C++ redistributables:
- Download from Microsoft website
- Or use `pip install tensorflow-cpu` for CPU-only version

### API Rate Limit Errors
If you hit CoinGecko's rate limit:
- Increase cache duration
- Reduce auto-update frequency
- Wait a few minutes before retrying

## 📄 License

MIT License - Feel free to use this project for learning and personal projects.

## 🙏 Credits

- **Data Source**: [CoinGecko API](https://www.coingecko.com/en/api)
- **Charts**: [Chart.js](https://www.chartjs.org/)
- **UI Framework**: [Bootstrap](https://getbootstrap.com/)
- **Icons**: [Font Awesome](https://fontawesome.com/)

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review API endpoint responses
3. Check browser console for JavaScript errors
4. Verify all dependencies are installed correctly

---

**Built with ❤️ using Flask, TensorFlow, and modern web technologies**
