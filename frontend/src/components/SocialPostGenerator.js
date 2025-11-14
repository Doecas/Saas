import React, { useState } from 'react';
import axios from 'axios';
import { Loader2, Copy, Check } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const SocialPostGenerator = ({ onGeneration }) => {
  const [platform, setPlatform] = useState('linkedin');
  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState('professional');
  const [language, setLanguage] = useState('english');
  const [count, setCount] = useState(1);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [error, setError] = useState(null);

  const platforms = [
    { id: 'linkedin', name: 'LinkedIn', color: 'bg-blue-600' },
    { id: 'twitter', name: 'Twitter/X', color: 'bg-sky-500' },
    { id: 'facebook', name: 'Facebook', color: 'bg-blue-700' },
    { id: 'instagram', name: 'Instagram', color: 'bg-pink-600' }
  ];

  const tones = ['professional', 'casual', 'funny', 'inspiring'];
  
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

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResults([]);

    try {
      const response = await axios.post(
        `${API}/generate/social`,
        { platform, topic, tone, language, count },
        { withCredentials: true }
      );
      setResults(response.data.contents);
      onGeneration(response.data.credits_remaining);
    } catch (error) {
      setError(error.response?.data?.detail || 'Failed to generate content');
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
      <h2 className="text-2xl font-bold text-gray-800 mb-6" data-testid="social-post-title">
        Generate Social Media Post
      </h2>

      <form onSubmit={handleGenerate} className="space-y-6">
        {/* Platform Selection */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            Select Platform
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {platforms.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPlatform(p.id)}
                className={`p-4 rounded-lg font-semibold transition ${
                  platform === p.id
                    ? `${p.color} text-white`
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                data-testid={`platform-${p.id}`}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>

        {/* Topic Input */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            What's your post about?
          </label>
          <textarea
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="E.g., Tips for remote work productivity, New product launch, Industry insights..."
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
            rows="3"
            required
            data-testid="topic-input"
          />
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
          disabled={loading}
          className="w-full bg-purple-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition flex items-center justify-center space-x-2"
          data-testid="generate-btn"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Generating...</span>
            </>
          ) : (
            <span>Generate Post</span>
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

export default SocialPostGenerator;
