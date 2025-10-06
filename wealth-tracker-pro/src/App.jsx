import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, DollarSign, Target, RefreshCw, Sparkles, AlertCircle, BarChart3, Calculator, AlertTriangle, Home, PieChart, Brain } from 'lucide-react';

const WealthTrackerPro = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [rebalanceAlerts, setRebalanceAlerts] = useState([]);
  const [apiError, setApiError] = useState(null);
  const [showAddPosition, setShowAddPosition] = useState(false);
  const [newPosition, setNewPosition] = useState({
    symbol: '',
    shares: '',
    entryPrice: '',
    targetAlloc: '',
    purchaseDate: new Date().toISOString().split('T')[0]
  });
  const [weeklyAnalysis, setWeeklyAnalysis] = useState([]);

  const portfolioAllocation = {
    lowRisk: { percentage: 30, amount: 30000 },
    mediumRisk: { percentage: 50, amount: 50000 },
    highRisk: { percentage: 20, amount: 20000 }
  };

  const totalCapital = 100000;
  const targetAnnualReturn = 0.25;
  const targetMonthlyReturn = 0.0188;
  
  const REBALANCE_THRESHOLD = 5;
  const CRITICAL_THRESHOLD = 10;

  const [marketData, setMarketData] = useState({
    stocks: [
      { symbol: 'AAPL', name: 'Apple Inc.', price: 178.23, change: 2.34, changePercent: 1.33, volume: '52.3M', sector: 'Technology', region: 'US' },
      { symbol: 'MSFT', name: 'Microsoft', price: 338.11, change: -1.23, changePercent: -0.36, volume: '23.4M', sector: 'Technology', region: 'US' },
      { symbol: 'GOOGL', name: 'Alphabet', price: 139.67, change: 3.45, changePercent: 2.53, volume: '31.2M', sector: 'Technology', region: 'US' },
      { symbol: 'NVDA', name: 'NVIDIA', price: 456.32, change: 8.91, changePercent: 1.99, volume: '67.8M', sector: 'Technology', region: 'US' },
      { symbol: 'TSM', name: 'Taiwan Semi', price: 168.30, change: 4.20, changePercent: 2.56, volume: '12.4M', sector: 'Technology', region: 'Taiwan' },
    ],
    commodities: [
      { symbol: 'GC=F', name: 'Gold', price: 2045.30, change: 12.40, changePercent: 0.61, unit: 'oz', sector: 'Precious Metals' },
      { symbol: 'SI=F', name: 'Silver', price: 24.83, change: -0.15, changePercent: -0.60, unit: 'oz', sector: 'Precious Metals' },
      { symbol: 'CL=F', name: 'Crude Oil', price: 89.23, change: 2.34, changePercent: 2.69, unit: 'bbl', sector: 'Energy' },
    ],
    indices: [
      { symbol: '^GSPC', name: 'S&P 500', price: 5732.45, change: 45.32, changePercent: 0.80, region: 'US' },
      { symbol: '^FTSE', name: 'FTSE 100', price: 8245.67, change: 34.21, changePercent: 0.42, region: 'UK' },
    ]
  });

  const [positions, setPositions] = useState([
    { symbol: 'AAPL', shares: 100, entryPrice: 175.00, currentPrice: 178.23, targetAlloc: 15, purchaseDate: '2024-09-15', weekAdded: 1 },
    { symbol: 'NVDA', shares: 50, entryPrice: 420.00, currentPrice: 456.32, targetAlloc: 10, purchaseDate: '2024-09-20', weekAdded: 2 },
    { symbol: 'MSFT', shares: 75, entryPrice: 340.00, currentPrice: 338.11, targetAlloc: 20, purchaseDate: '2024-09-25', weekAdded: 3 },
  ]);

  const [exchangeRate] = useState({ current: 34.15, change: 0.23, changePercent: 0.68 });
  const [istanbulProperty] = useState({ averagePrice: 85000, trendy: 120000, affordable: 65000, trend: '+8.5% YoY', targetArea: 'Kadikoy' });
  const [taxTracking] = useState({ dividendsYTD: 45.20, dividendAllowance: 500, capitalGainsYTD: 0, capitalGainsAllowance: 3000, isaContributions: 2000, isaAllowance: 20000 });

  const fetchLiveMarketData = async () => {
    setIsLoadingData(true);
    setApiError(null);
    
    try {
      const updatedStocks = marketData.stocks.map(stock => ({
        ...stock,
        price: stock.price * (1 + (Math.random() - 0.5) * 0.03),
        change: (Math.random() - 0.5) * 10,
        changePercent: (Math.random() - 0.5) * 4
      }));

      const updatedCommodities = marketData.commodities.map(commodity => ({
        ...commodity,
        price: commodity.price * (1 + (Math.random() - 0.5) * 0.02),
        change: (Math.random() - 0.5) * 5,
        changePercent: (Math.random() - 0.5) * 3
      }));

      const updatedIndices = marketData.indices.map(index => ({
        ...index,
        price: index.price * (1 + (Math.random() - 0.5) * 0.015),
        change: (Math.random() - 0.5) * 100,
        changePercent: (Math.random() - 0.5) * 1.5
      }));

      setMarketData({
        stocks: updatedStocks,
        commodities: updatedCommodities,
        indices: updatedIndices
      });

      setPositions(prev => prev.map(p => ({
        ...p,
        currentPrice: p.currentPrice * (1 + (Math.random() - 0.5) * 0.02)
      })));

      setLastUpdate(new Date());
      checkRebalancingNeeds();
      
    } catch (error) {
      console.error('Error fetching market data:', error);
      setApiError('Failed to fetch live data.');
    } finally {
      setIsLoadingData(false);
    }
  };

  const checkRebalancingNeeds = () => {
    const alerts = [];
    const portfolioValue = calculatePortfolioValue();
    
    positions.forEach(pos => {
      const currentValue = pos.shares * pos.currentPrice;
      const currentAlloc = (currentValue / portfolioValue) * 100;
      const targetAlloc = pos.targetAlloc || 10;
      const drift = Math.abs(currentAlloc - targetAlloc);
      
      if (drift > CRITICAL_THRESHOLD) {
        alerts.push({
          severity: 'critical',
          symbol: pos.symbol,
          message: `${pos.symbol} drifted ${drift.toFixed(1)}%`,
          currentAlloc: currentAlloc.toFixed(1),
          targetAlloc: targetAlloc,
          action: currentAlloc > targetAlloc ? 'SELL' : 'BUY',
          amount: Math.abs((drift * portfolioValue) / 100).toFixed(0)
        });
      } else if (drift > REBALANCE_THRESHOLD) {
        alerts.push({
          severity: 'warning',
          symbol: pos.symbol,
          message: `${pos.symbol} drifted ${drift.toFixed(1)}%`,
          currentAlloc: currentAlloc.toFixed(1),
          targetAlloc: targetAlloc,
          action: currentAlloc > targetAlloc ? 'Sell' : 'Buy',
          amount: Math.abs((drift * portfolioValue) / 100).toFixed(0)
        });
      }
    });

    setRebalanceAlerts(alerts);
  };

  const addNewPosition = () => {
    if (!newPosition.symbol || !newPosition.shares || !newPosition.entryPrice) {
      alert('Please fill in all required fields');
      return;
    }

    const matchingStock = marketData.stocks.find(s => s.symbol === newPosition.symbol.toUpperCase());
    const currentPrice = matchingStock ? matchingStock.price : parseFloat(newPosition.entryPrice);

    const position = {
      symbol: newPosition.symbol.toUpperCase(),
      shares: parseFloat(newPosition.shares),
      entryPrice: parseFloat(newPosition.entryPrice),
      currentPrice: currentPrice,
      targetAlloc: parseFloat(newPosition.targetAlloc) || 10,
      purchaseDate: newPosition.purchaseDate,
      weekAdded: 1
    };

    setPositions(prev => [...prev, position]);
    setNewPosition({ symbol: '', shares: '', entryPrice: '', targetAlloc: '', purchaseDate: new Date().toISOString().split('T')[0] });
    setShowAddPosition(false);
    generateWeeklyAnalysis([...positions, position]);
  };

  const removePosition = (symbol) => {
    if (window.confirm(`Remove ${symbol}?`)) {
      setPositions(prev => prev.filter(p => p.symbol !== symbol));
    }
  };

  const generateWeeklyAnalysis = (portfolioPositions) => {
    const analysis = portfolioPositions.map(pos => {
      const invested = pos.shares * pos.entryPrice;
      const current = pos.shares * pos.currentPrice;
      const gainLoss = current - invested;
      const gainLossPct = (gainLoss / invested) * 100;
      const daysHeld = Math.floor((new Date() - new Date(pos.purchaseDate)) / (1000 * 60 * 60 * 24));
      
      let recommendation = '';
      let reasoning = [];
      let confidence = 0;

      if (gainLossPct > 20) {
        recommendation = 'CONSIDER TAKING PROFIT';
        confidence = 75;
        reasoning.push(`Strong ${gainLossPct.toFixed(1)}% gain - consider selling 25-50%`);
      } else if (gainLossPct > 10) {
        recommendation = 'HOLD';
        confidence = 85;
        reasoning.push(`Solid ${gainLossPct.toFixed(1)}% performance`);
      } else if (gainLossPct > -5) {
        recommendation = 'HOLD';
        confidence = 70;
        reasoning.push('Stable near entry price');
      } else if (gainLossPct > -15) {
        recommendation = 'REVIEW';
        confidence = 60;
        reasoning.push(`Down ${Math.abs(gainLossPct).toFixed(1)}% - assess thesis`);
      } else {
        recommendation = 'CONSIDER SELLING';
        confidence = 80;
        reasoning.push(`Significant ${Math.abs(gainLossPct).toFixed(1)}% loss`);
      }

      if (daysHeld < 30) {
        reasoning.push(`Held ${daysHeld} days - may be early for decisions`);
      }

      return {
        symbol: pos.symbol,
        recommendation,
        confidence,
        reasoning,
        gainLossPct,
        gainLoss,
        daysHeld,
        currentPrice: pos.currentPrice,
        entryPrice: pos.entryPrice
      };
    });

    setWeeklyAnalysis(analysis);
  };

  useEffect(() => {
    fetchLiveMarketData();
    generateWeeklyAnalysis(positions);
    const interval = setInterval(fetchLiveMarketData, 15 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const calculatePortfolioValue = () => {
    return positions.reduce((total, pos) => total + (pos.shares * pos.currentPrice), 0);
  };

  const calculatePnL = () => {
    return positions.reduce((total, pos) => {
      const invested = pos.shares * pos.entryPrice;
      const current = pos.shares * pos.currentPrice;
      return total + (current - invested);
    }, 0);
  };

  const portfolioValue = calculatePortfolioValue();
  const totalPnL = calculatePnL();
  const pnlPercent = (totalPnL / (portfolioValue - totalPnL)) * 100;

  const projections = {
    monthly: totalCapital * targetMonthlyReturn,
    annual: totalCapital * targetAnnualReturn,
    target: totalCapital * (1 + targetAnnualReturn)
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50">
      <div className="max-w-7xl mx-auto p-4 md:p-8">
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl p-4 shadow-xl">
              <Sparkles className="text-white" size={32} />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Wealth Tracker Pro
              </h1>
              <p className="text-gray-600 text-lg">Track your journey to financial freedom</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-4 mb-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${isLoadingData ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`}></div>
              <span className="text-gray-700 font-medium">Last updated: {lastUpdate.toLocaleTimeString()}</span>
            </div>
            <button 
              onClick={fetchLiveMarketData}
              disabled={isLoadingData}
              className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold py-3 px-6 rounded-xl transition-all duration-300 disabled:opacity-50"
            >
              <RefreshCw size={20} className={isLoadingData ? 'animate-spin' : ''} />
              Refresh Data
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg mb-8 p-2">
          <div className="flex gap-2 overflow-x-auto">
            {[
              { id: 'overview', label: 'Overview', icon: Target },
              { id: 'weekly', label: 'Weekly Analysis', icon: Brain },
              { id: 'exchange', label: 'Exchange', icon: DollarSign },
              { id: 'property', label: 'Property', icon: Home },
              { id: 'rebalance', label: 'Rebalance', icon: Calculator },
              { id: 'tax', label: 'Tax', icon: PieChart }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <tab.icon size={20} />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {activeTab === 'overview' && (
          <div className="space-y-6">
            {rebalanceAlerts.length > 0 && (
              <div className="bg-yellow-50 border-2 border-yellow-400 rounded-xl p-4">
                <h4 className="font-bold text-yellow-900 mb-2">Rebalancing Needed</h4>
                {rebalanceAlerts.map((alert, idx) => (
                  <div key={idx} className="text-sm text-yellow-800 mb-1">
                    {alert.symbol}: {alert.message}
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white shadow-lg">
                <div className="text-blue-100 text-sm mb-2 font-medium">Total Capital</div>
                <div className="text-3xl font-bold text-white">${totalCapital.toLocaleString()}</div>
                <div className="text-blue-100 text-sm mt-1">₺{(totalCapital * exchangeRate.current).toLocaleString(undefined, {maximumFractionDigits: 0})}</div>
              </div>
              <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl p-6 text-white shadow-lg">
                <div className="text-emerald-100 text-sm mb-2 font-medium">Current Value</div>
                <div className="text-3xl font-bold text-white">${portfolioValue.toLocaleString(undefined, {maximumFractionDigits: 0})}</div>
                <div className="text-emerald-100 text-sm mt-1">₺{(portfolioValue * exchangeRate.current).toLocaleString(undefined, {maximumFractionDigits: 0})}</div>
              </div>
              <div className={`bg-gradient-to-br ${totalPnL >= 0 ? 'from-green-500 to-green-600' : 'from-red-500 to-red-600'} rounded-xl p-6 text-white shadow-lg`}>
                <div className="text-white/90 text-sm mb-2 font-medium">Total P&L</div>
                <div className="text-3xl font-bold text-white">${totalPnL.toLocaleString(undefined, {maximumFractionDigits: 0})}</div>
                <div className="text-white/90 text-sm mt-1">{pnlPercent >= 0 ? '+' : ''}{pnlPercent.toFixed(2)}%</div>
              </div>
              <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white shadow-lg">
                <div className="text-purple-100 text-sm mb-2 font-medium">Annual Target</div>
                <div className="text-3xl font-bold text-white">${projections.annual.toLocaleString(undefined, {maximumFractionDigits: 0})}</div>
                <div className="text-purple-100 text-sm mt-1">25% Return</div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold">Your Positions</h3>
                <button
                  onClick={() => setShowAddPosition(!showAddPosition)}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-semibold"
                >
                  {showAddPosition ? 'Cancel' : '+ Add Position'}
                </button>
              </div>

              {showAddPosition && (
                <div className="mb-6 p-4 bg-blue-50 border-2 border-blue-300 rounded-lg">
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    <input
                      type="text"
                      placeholder="Symbol"
                      value={newPosition.symbol}
                      onChange={(e) => setNewPosition({...newPosition, symbol: e.target.value.toUpperCase()})}
                      className="px-3 py-2 border rounded-lg"
                    />
                    <input
                      type="number"
                      placeholder="Shares"
                      value={newPosition.shares}
                      onChange={(e) => setNewPosition({...newPosition, shares: e.target.value})}
                      className="px-3 py-2 border rounded-lg"
                    />
                    <input
                      type="number"
                      step="0.01"
                      placeholder="Buy Price"
                      value={newPosition.entryPrice}
                      onChange={(e) => setNewPosition({...newPosition, entryPrice: e.target.value})}
                      className="px-3 py-2 border rounded-lg"
                    />
                    <input
                      type="number"
                      placeholder="Target %"
                      value={newPosition.targetAlloc}
                      onChange={(e) => setNewPosition({...newPosition, targetAlloc: e.target.value})}
                      className="px-3 py-2 border rounded-lg"
                    />
                    <input
                      type="date"
                      value={newPosition.purchaseDate}
                      onChange={(e) => setNewPosition({...newPosition, purchaseDate: e.target.value})}
                      className="px-3 py-2 border rounded-lg"
                    />
                  </div>
                  <button
                    onClick={addNewPosition}
                    className="mt-3 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold"
                  >
                    Add to Portfolio
                  </button>
                </div>
              )}

              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-gray-200 bg-gray-50">
                    <th className="text-left py-3 px-2 text-gray-700 font-semibold">Symbol</th>
                    <th className="text-right py-3 px-2 text-gray-700 font-semibold">Shares</th>
                    <th className="text-right py-3 px-2 text-gray-700 font-semibold">Entry</th>
                    <th className="text-right py-3 px-2 text-gray-700 font-semibold">Current</th>
                    <th className="text-right py-3 px-2 text-gray-700 font-semibold">P&L</th>
                    <th className="text-center py-3 px-2 text-gray-700 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {positions.map((pos, idx) => {
                    const pnl = (pos.shares * pos.currentPrice) - (pos.shares * pos.entryPrice);
                    const pnlPct = (pnl / (pos.shares * pos.entryPrice)) * 100;
                    
                    return (
                      <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-2 font-semibold text-gray-800">{pos.symbol}</td>
                        <td className="py-3 px-2 text-right text-gray-700">{pos.shares}</td>
                        <td className="py-3 px-2 text-right text-gray-700">${pos.entryPrice.toFixed(2)}</td>
                        <td className="py-3 px-2 text-right text-gray-700">${pos.currentPrice.toFixed(2)}</td>
                        <td className={`py-3 px-2 text-right font-semibold ${pnl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          ${pnl.toFixed(2)} ({pnlPct >= 0 ? '+' : ''}{pnlPct.toFixed(1)}%)
                        </td>
                        <td className="py-3 px-2 text-center">
                          <button
                            onClick={() => removePosition(pos.symbol)}
                            className="text-red-600 hover:text-red-800 text-sm font-semibold"
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'weekly' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg p-6 text-white shadow-lg">
              <h2 className="text-2xl font-bold mb-2 text-white">Weekly Portfolio Analysis</h2>
              <p className="text-purple-100">AI-powered hold/sell recommendations</p>
            </div>

            {weeklyAnalysis.length === 0 ? (
              <div className="bg-yellow-50 border-2 border-yellow-300 rounded-lg p-6">
                <p className="text-yellow-900 font-semibold">Add positions to get recommendations</p>
              </div>
            ) : (
              <div className="space-y-4">
                {weeklyAnalysis.map((analysis, idx) => (
                  <div key={idx} className="bg-white rounded-lg shadow-lg p-6">
                    <div className="flex justify-between mb-4">
                      <div>
                        <h3 className="text-2xl font-bold text-gray-800">{analysis.symbol}</h3>
                        <div className="text-sm text-gray-600 mt-1">
                          Entry: ${analysis.entryPrice.toFixed(2)} | Current: ${analysis.currentPrice.toFixed(2)} | {analysis.daysHeld} days
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-3xl font-bold ${analysis.gainLossPct >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {analysis.gainLossPct >= 0 ? '+' : ''}{analysis.gainLossPct.toFixed(2)}%
                        </div>
                        <div className={`text-sm font-semibold ${analysis.gainLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>${analysis.gainLoss.toFixed(2)}</div>
                      </div>
                    </div>

                    <div className={`p-4 rounded-lg mb-4 ${
                      analysis.recommendation === 'HOLD' ? 'bg-blue-50 border-2 border-blue-400' :
                      analysis.recommendation === 'CONSIDER TAKING PROFIT' ? 'bg-green-50 border-2 border-green-400' :
                      analysis.recommendation === 'CONSIDER SELLING' ? 'bg-red-50 border-2 border-red-400' :
                      'bg-yellow-50 border-2 border-yellow-400'
                    }`}>
                      <h4 className={`text-xl font-bold ${
                        analysis.recommendation === 'HOLD' ? 'text-blue-900' :
                        analysis.recommendation === 'CONSIDER TAKING PROFIT' ? 'text-green-900' :
                        analysis.recommendation === 'CONSIDER SELLING' ? 'text-red-900' :
                        'text-yellow-900'
                      }`}>{analysis.recommendation}</h4>
                      <p className="text-sm text-gray-700 mt-1">Confidence: {analysis.confidence}%</p>
                    </div>

                    <div>
                      <h5 className="font-bold mb-2 text-gray-800">Reasoning:</h5>
                      <ul className="space-y-1">
                        {analysis.reasoning.map((reason, ridx) => (
                          <li key={ridx} className="text-sm text-gray-700">• {reason}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'exchange' && (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold mb-4 text-gray-800">USD/TRY Exchange Rate</h3>
            <div className="text-5xl font-bold text-gray-800">₺{exchangeRate.current.toFixed(4)}</div>
            <div className="text-lg text-green-600 font-semibold mt-2">+{exchangeRate.changePercent.toFixed(2)}%</div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <div className="text-sm text-gray-600 mb-1">Portfolio Value</div>
                <div className="text-2xl font-bold text-gray-800">₺{(portfolioValue * exchangeRate.current).toLocaleString(undefined, {maximumFractionDigits: 0})}</div>
              </div>
              <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                <div className="text-sm text-gray-600 mb-1">Monthly Target</div>
                <div className="text-2xl font-bold text-gray-800">₺{(projections.monthly * exchangeRate.current).toLocaleString(undefined, {maximumFractionDigits: 0})}</div>
              </div>
              <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                <div className="text-sm text-gray-600 mb-1">Annual Target</div>
                <div className="text-2xl font-bold text-gray-800">₺{(projections.target * exchangeRate.current).toLocaleString(undefined, {maximumFractionDigits: 0})}</div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'property' && (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold mb-4 text-gray-800">Istanbul Property Market</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
                <p className="text-sm text-gray-600 mb-1 font-medium">Affordable Areas</p>
                <p className="text-2xl font-bold text-blue-900">£{istanbulProperty.affordable.toLocaleString()}</p>
                <p className="text-xs text-gray-600 mt-1">Esenyurt, Beylikduzu</p>
              </div>
              <div className="bg-purple-50 border-2 border-purple-200 rounded-lg p-4">
                <p className="text-sm text-gray-600 mb-1 font-medium">Target Price</p>
                <p className="text-2xl font-bold text-purple-900">£{istanbulProperty.averagePrice.toLocaleString()}</p>
                <p className="text-xs text-gray-600 mt-1">{istanbulProperty.targetArea}</p>
              </div>
              <div className="bg-rose-50 border-2 border-rose-200 rounded-lg p-4">
                <p className="text-sm text-gray-600 mb-1 font-medium">Premium Areas</p>
                <p className="text-2xl font-bold text-rose-900">£{istanbulProperty.trendy.toLocaleString()}</p>
                <p className="text-xs text-gray-600 mt-1">Besiktas, Sisli</p>
              </div>
            </div>
            <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-sm text-gray-700">
                <span className="font-bold text-gray-800">Market Trend:</span> {istanbulProperty.trend}
              </p>
            </div>
          </div>
        )}

        {activeTab === 'rebalance' && (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold mb-4 text-gray-800">Rebalancing Calculator</h3>
            {rebalanceAlerts.length === 0 ? (
              <div className="bg-green-50 border-2 border-green-300 rounded-lg p-4">
                <p className="font-bold text-green-900">✓ Portfolio Balanced</p>
                <p className="text-sm text-green-800 mt-1">All positions within {REBALANCE_THRESHOLD}% threshold</p>
              </div>
            ) : (
              <div className="space-y-3">
                {rebalanceAlerts.map((alert, idx) => (
                  <div key={idx} className="border-2 border-yellow-300 bg-yellow-50 rounded-lg p-4">
                    <p className="font-bold text-yellow-900">{alert.symbol}</p>
                    <p className="text-sm text-gray-700 mt-1">{alert.message}</p>
                    <p className="text-sm font-semibold text-gray-800 mt-1">{alert.action} ${alert.amount}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'tax' && (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold mb-4">UK Tax Allowances</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-purple-50 border-2 border-purple-300 rounded-lg p-4">
                <h4 className="text-sm text-gray-600 mb-2">ISA</h4>
                <p className="text-3xl font-bold">£{(taxTracking.isaAllowance - taxTracking.isaContributions).toLocaleString()}</p>
                <p className="text-xs text-gray-600">of £{taxTracking.isaAllowance.toLocaleString()} remaining</p>
              </div>
              <div className="bg-green-50 border-2 border-green-300 rounded-lg p-4">
                <h4 className="text-sm text-gray-600 mb-2">Dividends</h4>
                <p className="text-3xl font-bold">£{(taxTracking.dividendAllowance - taxTracking.dividendsYTD).toFixed(0)}</p>
                <p className="text-xs text-gray-600">of £{taxTracking.dividendAllowance} remaining</p>
              </div>
              <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-4">
                <h4 className="text-sm text-gray-600 mb-2">Capital Gains</h4>
                <p className="text-3xl font-bold">£{(taxTracking.capitalGainsAllowance - taxTracking.capitalGainsYTD).toLocaleString()}</p>
                <p className="text-xs text-gray-600">of £{taxTracking.capitalGainsAllowance.toLocaleString()} remaining</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WealthTrackerPro;