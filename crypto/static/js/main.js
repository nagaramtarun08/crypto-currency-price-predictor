// API Base URL
const API_BASE = '';

// Global state
let currentCoinId = null;
let currentCoinData = null;
let priceChart = null;
let predictionChart = null;
let priceUpdateInterval = null;

// Initialize app
document.addEventListener('DOMContentLoaded', async () => {
    await loadCoins();
    setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
    const coinSelector = document.getElementById('coin-selector');
    coinSelector.addEventListener('change', handleCoinChange);
    
    const predictBtn = document.getElementById('predict-btn');
    predictBtn.addEventListener('click', handlePredict);
}

// Load available coins
async function loadCoins() {
    try {
        showLoading(true);
        const response = await fetch(`${API_BASE}/api/coins`);
        const data = await response.json();
        
        if (data.success) {
            const coinSelector = document.getElementById('coin-selector');
            coinSelector.innerHTML = '<option value="">Select a cryptocurrency...</option>';
            
            data.data.forEach(coin => {
                const option = document.createElement('option');
                option.value = coin.id;
                option.textContent = `${coin.name} (${coin.symbol})`;
                option.dataset.symbol = coin.symbol;
                option.dataset.name = coin.name;
                coinSelector.appendChild(option);
            });
        } else {
            showError('Failed to load cryptocurrencies');
        }
    } catch (error) {
        showError('Error loading cryptocurrencies: ' + error.message);
    } finally {
        showLoading(false);
    }
}

// Handle coin selection change
async function handleCoinChange(event) {
    const coinId = event.target.value;
    
    if (!coinId) {
        hideAllSections();
        return;
    }
    
    const selectedOption = event.target.options[event.target.selectedIndex];
    const coinName = selectedOption.dataset.name;
    const coinSymbol = selectedOption.dataset.symbol;
    
    currentCoinId = coinId;
    
    // Update coin info
    document.getElementById('coin-name').textContent = coinName;
    document.getElementById('coin-symbol').textContent = coinSymbol;
    
    // Load price data
    await loadPriceData(coinId);
    
    // Show sections
    document.getElementById('price-section').style.display = 'block';
    document.getElementById('chart-section').style.display = 'block';
    document.getElementById('prediction-section').style.display = 'block';
    
    // Hide prediction results
    document.getElementById('prediction-results').style.display = 'none';
    
    // Start auto-update
    startPriceUpdates();
}

// Load price data
async function loadPriceData(coinId) {
    try {
        showLoading(true);
        const response = await fetch(`${API_BASE}/api/price/${coinId}`);
        const data = await response.json();
        
        if (data.success) {
            currentCoinData = data.data;
            updatePriceDisplay(data.data.current);
            renderPriceChart(data.data.historical);
        } else {
            showError('Failed to load price data');
        }
    } catch (error) {
        showError('Error loading price data: ' + error.message);
    } finally {
        showLoading(false);
    }
}

// Update price display
function updatePriceDisplay(priceData) {
    // Current price
    const currentPrice = document.getElementById('current-price');
    currentPrice.textContent = formatCurrency(priceData.price);
    
    // Price change
    const priceChange = document.getElementById('price-change');
    const changeValue = document.getElementById('change-value');
    const change = priceData.change_24h;
    
    changeValue.textContent = `${change >= 0 ? '+' : ''}${change.toFixed(2)}%`;
    priceChange.className = 'price-change ' + (change >= 0 ? 'positive' : 'negative');
    
    const icon = priceChange.querySelector('i');
    icon.className = change >= 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down';
    
    // Volume and market cap
    document.getElementById('volume-24h').textContent = formatLargeNumber(priceData.volume_24h);
    document.getElementById('market-cap').textContent = formatLargeNumber(priceData.market_cap);
}

// Render price chart
function renderPriceChart(historicalData) {
    const ctx = document.getElementById('price-chart');
    
    // Destroy existing chart
    if (priceChart) {
        priceChart.destroy();
    }
    
    const gradient = ctx.getContext('2d').createLinearGradient(0, 0, 0, 400);
    gradient.addColorStop(0, 'rgba(102, 126, 234, 0.4)');
    gradient.addColorStop(1, 'rgba(118, 75, 162, 0.0)');
    
    priceChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: historicalData.dates,
            datasets: [{
                label: 'Price (USD)',
                data: historicalData.prices,
                borderColor: 'rgb(102, 126, 234)',
                backgroundColor: gradient,
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 0,
                pointHoverRadius: 6,
                pointHoverBackgroundColor: 'rgb(102, 126, 234)',
                pointHoverBorderColor: '#fff',
                pointHoverBorderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    backgroundColor: 'rgba(15, 12, 41, 0.9)',
                    titleColor: '#fff',
                    bodyColor: '#cbd5e1',
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderWidth: 1,
                    padding: 12,
                    displayColors: false,
                    callbacks: {
                        label: (context) => {
                            return 'Price: ' + formatCurrency(context.parsed.y);
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        color: 'rgba(255, 255, 255, 0.05)',
                        drawBorder: false
                    },
                    ticks: {
                        color: '#94a3b8',
                        maxTicksLimit: 10
                    }
                },
                y: {
                    grid: {
                        color: 'rgba(255, 255, 255, 0.05)',
                        drawBorder: false
                    },
                    ticks: {
                        color: '#94a3b8',
                        callback: (value) => {
                            return '$' + value.toLocaleString();
                        }
                    }
                }
            },
            interaction: {
                mode: 'nearest',
                axis: 'x',
                intersect: false
            }
        }
    });
}

// Handle prediction
async function handlePredict() {
    if (!currentCoinId) return;
    
    try {
        const predictBtn = document.getElementById('predict-btn');
        const loadingState = document.getElementById('prediction-loading');
        const resultsDiv = document.getElementById('prediction-results');
        
        // Show loading
        predictBtn.disabled = true;
        loadingState.style.display = 'block';
        resultsDiv.style.display = 'none';
        
        // Fetch predictions (using simple model for faster response)
        const response = await fetch(`${API_BASE}/api/predict/${currentCoinId}?use_lstm=false`);
        const data = await response.json();
        
        if (data.success) {
            renderPredictionChart(data.data);
            updatePredictionSummary(data.data);
            
            // Update model type badge
            document.getElementById('model-type').textContent = data.data.model_type;
            
            // Show results
            loadingState.style.display = 'none';
            resultsDiv.style.display = 'block';
        } else {
            showError('Failed to generate predictions');
            loadingState.style.display = 'none';
        }
    } catch (error) {
        showError('Error generating predictions: ' + error.message);
        document.getElementById('prediction-loading').style.display = 'none';
    } finally {
        document.getElementById('predict-btn').disabled = false;
    }
}

// Render prediction chart
function renderPredictionChart(predictionData) {
    const ctx = document.getElementById('prediction-chart');
    
    // Destroy existing chart
    if (predictionChart) {
        predictionChart.destroy();
    }
    
    // Combine historical and prediction data
    const historicalDates = currentCoinData.historical.dates;
    const historicalPrices = currentCoinData.historical.prices;
    
    // Get last 14 days of historical data
    const recentDates = historicalDates.slice(-14);
    const recentPrices = historicalPrices.slice(-14);
    
    // Combine dates
    const allDates = [...recentDates, ...predictionData.dates];
    
    // Create datasets
    const historicalDataset = [...recentPrices, ...Array(predictionData.dates.length).fill(null)];
    const predictionDataset = [...Array(recentDates.length).fill(null), ...predictionData.predictions];
    const lowerBoundDataset = [...Array(recentDates.length).fill(null), ...predictionData.lower_bound];
    const upperBoundDataset = [...Array(recentDates.length).fill(null), ...predictionData.upper_bound];
    
    const gradient1 = ctx.getContext('2d').createLinearGradient(0, 0, 0, 400);
    gradient1.addColorStop(0, 'rgba(59, 130, 246, 0.3)');
    gradient1.addColorStop(1, 'rgba(59, 130, 246, 0.0)');
    
    const gradient2 = ctx.getContext('2d').createLinearGradient(0, 0, 0, 400);
    gradient2.addColorStop(0, 'rgba(236, 72, 153, 0.3)');
    gradient2.addColorStop(1, 'rgba(236, 72, 153, 0.0)');
    
    predictionChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: allDates,
            datasets: [
                {
                    label: 'Historical',
                    data: historicalDataset,
                    borderColor: 'rgb(59, 130, 246)',
                    backgroundColor: gradient1,
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 0
                },
                {
                    label: 'Prediction',
                    data: predictionDataset,
                    borderColor: 'rgb(236, 72, 153)',
                    backgroundColor: gradient2,
                    borderWidth: 3,
                    borderDash: [5, 5],
                    fill: true,
                    tension: 0.4,
                    pointRadius: 4,
                    pointBackgroundColor: 'rgb(236, 72, 153)',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2
                },
                {
                    label: 'Lower Bound',
                    data: lowerBoundDataset,
                    borderColor: 'rgba(236, 72, 153, 0.3)',
                    borderWidth: 1,
                    fill: false,
                    tension: 0.4,
                    pointRadius: 0,
                    borderDash: [2, 2]
                },
                {
                    label: 'Upper Bound',
                    data: upperBoundDataset,
                    borderColor: 'rgba(236, 72, 153, 0.3)',
                    borderWidth: 1,
                    fill: '-1',
                    backgroundColor: 'rgba(236, 72, 153, 0.1)',
                    tension: 0.4,
                    pointRadius: 0,
                    borderDash: [2, 2]
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        color: '#cbd5e1',
                        padding: 15,
                        filter: (item) => item.text !== 'Lower Bound' && item.text !== 'Upper Bound'
                    }
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    backgroundColor: 'rgba(15, 12, 41, 0.9)',
                    titleColor: '#fff',
                    bodyColor: '#cbd5e1',
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderWidth: 1,
                    padding: 12,
                    callbacks: {
                        label: (context) => {
                            if (context.parsed.y !== null) {
                                return context.dataset.label + ': ' + formatCurrency(context.parsed.y);
                            }
                            return '';
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        color: 'rgba(255, 255, 255, 0.05)',
                        drawBorder: false
                    },
                    ticks: {
                        color: '#94a3b8'
                    }
                },
                y: {
                    grid: {
                        color: 'rgba(255, 255, 255, 0.05)',
                        drawBorder: false
                    },
                    ticks: {
                        color: '#94a3b8',
                        callback: (value) => {
                            return '$' + value.toLocaleString();
                        }
                    }
                }
            },
            interaction: {
                mode: 'nearest',
                axis: 'x',
                intersect: false
            }
        }
    });
}

// Update prediction summary
function updatePredictionSummary(predictionData) {
    const currentPrice = currentCoinData.current.price;
    const predictedPrice = predictionData.predictions[predictionData.predictions.length - 1];
    const change = ((predictedPrice - currentPrice) / currentPrice) * 100;
    
    document.getElementById('predicted-price').textContent = formatCurrency(predictedPrice);
    
    const changeElement = document.getElementById('predicted-change');
    changeElement.textContent = `${change >= 0 ? '+' : ''}${change.toFixed(2)}%`;
    changeElement.style.color = change >= 0 ? '#22c55e' : '#ef4444';
}

// Start auto price updates
function startPriceUpdates() {
    // Clear existing interval
    if (priceUpdateInterval) {
        clearInterval(priceUpdateInterval);
    }
    
    // Update every 30 seconds
    priceUpdateInterval = setInterval(async () => {
        if (currentCoinId) {
            try {
                const response = await fetch(`${API_BASE}/api/price/${currentCoinId}`);
                const data = await response.json();
                
                if (data.success) {
                    updatePriceDisplay(data.data.current);
                }
            } catch (error) {
                console.error('Error updating price:', error);
            }
        }
    }, 30000);
}

// Hide all sections
function hideAllSections() {
    document.getElementById('price-section').style.display = 'none';
    document.getElementById('chart-section').style.display = 'none';
    document.getElementById('prediction-section').style.display = 'none';
    
    // Clear interval
    if (priceUpdateInterval) {
        clearInterval(priceUpdateInterval);
    }
}

// Show/hide loading overlay
function showLoading(show) {
    document.getElementById('loading-overlay').style.display = show ? 'flex' : 'none';
}

// Show error message
function showError(message) {
    const errorDiv = document.getElementById('error-message');
    const errorText = document.getElementById('error-text');
    
    errorText.textContent = message;
    errorDiv.style.display = 'flex';
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        errorDiv.style.display = 'none';
    }, 5000);
}

// Utility: Format currency
function formatCurrency(value) {
    if (value >= 1) {
        return '$' + value.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    } else {
        return '$' + value.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 6
        });
    }
}

// Utility: Format large numbers
function formatLargeNumber(value) {
    if (value >= 1e12) {
        return '$' + (value / 1e12).toFixed(2) + 'T';
    } else if (value >= 1e9) {
        return '$' + (value / 1e9).toFixed(2) + 'B';
    } else if (value >= 1e6) {
        return '$' + (value / 1e6).toFixed(2) + 'M';
    } else if (value >= 1e3) {
        return '$' + (value / 1e3).toFixed(2) + 'K';
    } else {
        return '$' + value.toFixed(2);
    }
}
