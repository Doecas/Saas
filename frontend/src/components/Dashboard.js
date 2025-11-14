import React, { useState, useEffect } from 'react';
import { Sparkles, LogOut, MessageSquare, FileText, Package, History, Coins } from 'lucide-react';
import axios from 'axios';
import SocialPostGenerator from './SocialPostGenerator';
import ArticleGenerator from './ArticleGenerator';
import ProductGenerator from './ProductGenerator';
import HistoryPanel from './HistoryPanel';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = ({ user, onLogout, onCreditsUpdate }) => {
  const [activeTab, setActiveTab] = useState('social');
  const [credits, setCredits] = useState(user.credits);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await axios.get(`${API}/history`, {
        withCredentials: true
      });
      setHistory(response.data);
    } catch (error) {
      console.error('Failed to fetch history:', error);
    }
  };

  const handleGeneration = (newCredits) => {
    setCredits(newCredits);
    onCreditsUpdate(newCredits);
    fetchHistory(); // Refresh history
  };

  const tabs = [
    { id: 'social', label: 'Social Media', icon: <MessageSquare className="w-5 h-5" /> },
    { id: 'article', label: 'Blog Article', icon: <FileText className="w-5 h-5" /> },
    { id: 'product', label: 'Product Description', icon: <Package className="w-5 h-5" /> }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700">
      {/* Header */}
      <header className="bg-white/10 backdrop-blur-lg border-b border-white/20">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-8 h-8 text-yellow-300" />
              <h1 className="text-2xl font-bold text-white">ContentAI</h1>
            </div>

            <div className="flex items-center space-x-6">
              {/* Credits Display */}
              <div className="flex items-center space-x-2 bg-white/20 px-4 py-2 rounded-lg" data-testid="credits-display">
                <Coins className="w-5 h-5 text-yellow-300" />
                <span className="font-bold text-white">{credits} Credits</span>
              </div>

              {/* History Button */}
              <button
                onClick={() => setShowHistory(!showHistory)}
                className="flex items-center space-x-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-white transition"
                data-testid="history-btn"
              >
                <History className="w-5 h-5" />
                <span>History</span>
              </button>

              {/* User Info & Logout */}
              <div className="flex items-center space-x-4">
                {user.picture && (
                  <img
                    src={user.picture}
                    alt={user.name}
                    className="w-10 h-10 rounded-full border-2 border-white/50"
                  />
                )}
                <div className="text-white">
                  <p className="font-semibold">{user.name}</p>
                  <p className="text-sm text-white/70">{user.email}</p>
                </div>
                <button
                  onClick={onLogout}
                  className="p-2 hover:bg-white/20 rounded-lg transition"
                  title="Logout"
                  data-testid="logout-btn"
                >
                  <LogOut className="w-5 h-5 text-white" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8">
        <div className="flex gap-6">
          {/* Main Content */}
          <div className={`flex-1 ${showHistory ? 'lg:w-2/3' : 'w-full'}`}>
            {/* Tabs */}
            <div className="bg-white/10 backdrop-blur-lg rounded-t-2xl p-2">
              <div className="flex space-x-2">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-semibold transition ${
                      activeTab === tab.id
                        ? 'bg-white text-purple-600'
                        : 'text-white hover:bg-white/20'
                    }`}
                    data-testid={`tab-${tab.id}`}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Content Area */}
            <div className="bg-white rounded-b-2xl p-8 shadow-xl">
              {activeTab === 'social' && (
                <SocialPostGenerator onGeneration={handleGeneration} />
              )}
              {activeTab === 'article' && (
                <ArticleGenerator onGeneration={handleGeneration} />
              )}
              {activeTab === 'product' && (
                <ProductGenerator onGeneration={handleGeneration} />
              )}
            </div>
          </div>

          {/* History Sidebar */}
          {showHistory && (
            <div className="lg:w-1/3">
              <HistoryPanel history={history} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
