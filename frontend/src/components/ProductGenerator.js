import React, { useState } from 'react';
import axios from 'axios';
import { Loader2, Copy, Check, X } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ProductGenerator = ({ onGeneration }) => {
  const [productName, setProductName] = useState('');
  const [features, setFeatures] = useState([]);
  const [featureInput, setFeatureInput] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [tone, setTone] = useState('persuasive');
  const [language, setLanguage] = useState('english');
  const [count, setCount] = useState(1);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [error, setError] = useState(null);

  const tones = ['persuasive', 'professional', 'casual', 'luxury', 'friendly'];
  
  const languages = [
    { id: 'english', name: 'English', flag: '🇬🇧' },
    { id: 'french', name: 'Français', flag: '🇫🇷' },
    { id: 'spanish', name: 'Español', flag: '🇪🇸' },
    { id: 'german', name: 'Deutsch', flag: '🇩🇪' },
    { id: 'italian', name: 'Italiano', flag: '🇮🇹' },
    { id: 'portuguese', name: 'Português', flag: '🇵🇹' },
    { id: 'dutch', name: 'Nederlands', flag: '🇳🇱' },
    { id: 'arabic', name: 'العربية', flag: '🇸🇦' },
    { id: 'chinese', name: '中文', flag: '🇨🇳' },
    { id: 'japanese', name: '日本語', flag: '🇯🇵' }
  ];

  const handleAddFeature = (e) => {
    e.preventDefault();
    if (featureInput.trim() && !features.includes(featureInput.trim())) {
      setFeatures([...features, featureInput.trim()]);
      setFeatureInput('');
    }
  };

  const handleRemoveFeature = (feature) => {
    setFeatures(features.filter((f) => f !== feature));
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResults([]);

    try {
      const response = await axios.post(
        `${API}/generate/product`,
        { product_name: productName, features, target_audience: targetAudience, tone, language, count },
        { withCredentials: true }
      );
      setResults(response.data.contents);
      onGeneration(response.data.credits_remaining);
    } catch (error) {
      setError(error.response?.data?.detail || 'Failed to generate description');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (content, index) => {
    navigator.clipboard.writeText(content);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6" data-testid="product-title">
        Generate Product Description
      </h2>

      <form onSubmit={handleGenerate} className="space-y-6">
        {/* Product Name */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Product Name
          </label>
          <input
            type="text"
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
            placeholder="E.g., Premium Wireless Headphones"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
            required
            data-testid="product-name-input"
          />
        </div>

        {/* Target Audience */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Target Audience
          </label>
          <input
            type="text"
            value={targetAudience}
            onChange={(e) => setTargetAudience(e.target.value)}
            placeholder="E.g., Music professionals, Gamers, Commuters..."
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
            required
            data-testid="target-audience-input"
          />
        </div>

        {/* Features */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Key Features (Press Enter to add)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={featureInput}
              onChange={(e) => setFeatureInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddFeature(e)}
              placeholder="Add a feature..."
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
              data-testid="feature-input"
            />
            <button
              type="button"
              onClick={handleAddFeature}
              className="px-6 py-3 bg-gray-200 hover:bg-gray-300 rounded-lg font-medium transition"
              data-testid="add-feature-btn"
            >
              Add
            </button>
          </div>
          {features.length > 0 && (
            <div className="space-y-2 mt-3">
              {features.map((feature, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between bg-gray-50 px-4 py-2 rounded-lg"
                  data-testid={`feature-item-${index}`}
                >
                  <span className="text-gray-700">{feature}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveFeature(feature)}
                    className="text-gray-400 hover:text-red-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Tone Selection */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Tone
          </label>
          <div className="flex flex-wrap gap-2">
            {tones.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTone(t)}
                className={`px-4 py-2 rounded-lg font-medium capitalize transition ${
                  tone === t
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                data-testid={`tone-${t}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Language Selection */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Language / Langue
          </label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent bg-white"
            data-testid="language-select"
          >
            {languages.map((lang) => (
              <option key={lang.id} value={lang.id}>
                {lang.flag} {lang.name}
              </option>
            ))}
          </select>
        </div>

        {/* Number of Variations */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Number of Variations (1 credit per variation)
          </label>
          <div className="flex items-center space-x-4">
            <input
              type="range"
              min="1"
              max="7"
              value={count}
              onChange={(e) => setCount(parseInt(e.target.value))}
              className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
              data-testid="count-slider"
            />
            <div className="flex items-center justify-center w-16 h-12 bg-purple-100 text-purple-700 font-bold text-xl rounded-lg">
              {count}
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            This will use {count} credit{count > 1 ? 's' : ''}
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg" data-testid="error-message">
            {error}
          </div>
        )}

        {/* Generate Button */}
        <button
          type="submit"
          disabled={loading || features.length === 0}
          className="w-full bg-purple-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition flex items-center justify-center space-x-2"
          data-testid="generate-btn"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Generating Description...</span>
            </>
          ) : (
            <span>Generate Description</span>
          )}
        </button>
      </form>

      {/* Results */}
      {results.length > 0 && (
        <div className="mt-8 space-y-4" data-testid="result-container">
          <h3 className="text-lg font-bold text-gray-800">
            Generated Variations ({results.length})
          </h3>
          <div className="space-y-4">
            {results.map((content, index) => (
              <div key={index} className="bg-gray-50 border border-gray-200 rounded-lg p-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-semibold text-purple-600">
                    Variation {index + 1}
                  </span>
                  <button
                    onClick={() => handleCopy(content, index)}
                    className="flex items-center space-x-2 px-3 py-1.5 bg-white hover:bg-gray-100 rounded-lg transition border border-gray-300"
                    data-testid={`copy-btn-${index}`}
                  >
                    {copiedIndex === index ? (
                      <>
                        <Check className="w-4 h-4 text-green-600" />
                        <span className="text-green-600 font-medium text-sm">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span className="text-sm">Copy</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="whitespace-pre-wrap text-gray-800" data-testid={`generated-content-${index}`}>
                  {content}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductGenerator;
