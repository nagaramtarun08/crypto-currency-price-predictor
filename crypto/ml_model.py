import numpy as np
import pandas as pd
from sklearn.preprocessing import MinMaxScaler
import warnings
warnings.filterwarnings('ignore')

# Try to import TensorFlow, but make it optional
try:
    from tensorflow import keras
    from tensorflow.keras.models import Sequential
    from tensorflow.keras.layers import LSTM, Dense, Dropout
    TENSORFLOW_AVAILABLE = True
except ImportError:
    TENSORFLOW_AVAILABLE = False
    print("TensorFlow not available. Using simple predictor only.")

class CryptoPricePredictor:
    """LSTM-based cryptocurrency price prediction model."""
    
    def __init__(self, lookback=60, forecast_days=7):
        self.lookback = lookback  # Number of days to look back
        self.forecast_days = forecast_days  # Number of days to predict
        self.scaler = MinMaxScaler(feature_range=(0, 1))
        self.model = None
        
    def prepare_data(self, prices):
        """Prepare data for LSTM model."""
        # Convert to numpy array and reshape
        data = np.array(prices).reshape(-1, 1)
        
        # Normalize the data
        scaled_data = self.scaler.fit_transform(data)
        
        # Create sequences
        X, y = [], []
        for i in range(self.lookback, len(scaled_data)):
            X.append(scaled_data[i-self.lookback:i, 0])
            y.append(scaled_data[i, 0])
        
        X, y = np.array(X), np.array(y)
        X = np.reshape(X, (X.shape[0], X.shape[1], 1))
        
        return X, y, scaled_data
    
    def build_model(self):
        """Build LSTM neural network model."""
        if not TENSORFLOW_AVAILABLE:
            raise ImportError("TensorFlow is not installed. Cannot build LSTM model.")
        
        model = Sequential([
            LSTM(units=50, return_sequences=True, input_shape=(self.lookback, 1)),
            Dropout(0.2),
            LSTM(units=50, return_sequences=True),
            Dropout(0.2),
            LSTM(units=50),
            Dropout(0.2),
            Dense(units=1)
        ])
        
        model.compile(optimizer='adam', loss='mean_squared_error')
        self.model = model
        return model
    
    def train(self, prices, epochs=50, batch_size=32, verbose=0):
        """Train the LSTM model on historical prices."""
        if len(prices) < self.lookback + 10:
            raise ValueError(f"Need at least {self.lookback + 10} days of data")
        
        X, y, _ = self.prepare_data(prices)
        
        if self.model is None:
            self.build_model()
        
        # Train the model
        self.model.fit(X, y, epochs=epochs, batch_size=batch_size, verbose=verbose)
        
    def predict_future(self, prices):
        """Predict future prices."""
        if self.model is None:
            raise ValueError("Model not trained yet")
        
        # Prepare the data
        data = np.array(prices).reshape(-1, 1)
        scaled_data = self.scaler.transform(data)
        
        # Get the last lookback days
        last_sequence = scaled_data[-self.lookback:]
        
        # Predict future prices
        predictions = []
        current_sequence = last_sequence.copy()
        
        for _ in range(self.forecast_days):
            # Reshape for prediction
            current_input = current_sequence.reshape(1, self.lookback, 1)
            
            # Make prediction
            predicted_scaled = self.model.predict(current_input, verbose=0)
            
            # Inverse transform to get actual price
            predicted_price = self.scaler.inverse_transform(predicted_scaled)[0, 0]
            predictions.append(predicted_price)
            
            # Update sequence for next prediction
            current_sequence = np.append(current_sequence[1:], predicted_scaled, axis=0)
        
        return predictions
    
    def predict_with_confidence(self, prices, num_simulations=10):
        """Predict future prices with confidence intervals using multiple simulations."""
        all_predictions = []
        
        for _ in range(num_simulations):
            predictions = self.predict_future(prices)
            all_predictions.append(predictions)
        
        all_predictions = np.array(all_predictions)
        
        # Calculate mean and confidence intervals
        mean_predictions = np.mean(all_predictions, axis=0)
        std_predictions = np.std(all_predictions, axis=0)
        
        lower_bound = mean_predictions - 1.96 * std_predictions
        upper_bound = mean_predictions + 1.96 * std_predictions
        
        return {
            'predictions': mean_predictions.tolist(),
            'lower_bound': lower_bound.tolist(),
            'upper_bound': upper_bound.tolist()
        }


class SimplePricePredictor:
    """Simple moving average-based predictor as fallback."""
    
    def __init__(self, forecast_days=7):
        self.forecast_days = forecast_days
    
    def predict(self, prices):
        """Predict using weighted moving average."""
        if len(prices) < 7:
            # Not enough data, just use last price with slight trend
            last_price = prices[-1]
            trend = 0
            if len(prices) >= 2:
                trend = (prices[-1] - prices[-2]) / prices[-2]
            
            predictions = []
            for i in range(1, self.forecast_days + 1):
                predicted_price = last_price * (1 + trend * i * 0.5)
                predictions.append(predicted_price)
            
            return predictions
        
        # Calculate weighted moving average with recent prices having more weight
        recent_prices = prices[-30:] if len(prices) >= 30 else prices
        weights = np.exp(np.linspace(-1, 0, len(recent_prices)))
        weights = weights / weights.sum()
        
        weighted_avg = np.sum(recent_prices * weights)
        
        # Calculate trend from last 7 days
        recent_7 = prices[-7:]
        trend = (recent_7[-1] - recent_7[0]) / (recent_7[0] * 7)
        
        # Generate predictions
        predictions = []
        for i in range(1, self.forecast_days + 1):
            predicted_price = weighted_avg * (1 + trend * i)
            predictions.append(predicted_price)
        
        return predictions
