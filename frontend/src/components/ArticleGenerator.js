import React, { useState } from 'react';
import axios from 'axios';
import { Loader2, Copy, Check, X } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ArticleGenerator = ({ onGeneration }) => {
  const [title, setTitle] = useState('');
  const [keywords, setKeywords] = useState([]);
  const [keywordInput, setKeywordInput] = useState('');
  const [length, setLength] = useState('medium');
  const [tone, setTone] = useState('informative');
  const [language, setLanguage] = useState('english');
  const [count, setCount] = useState(1);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [error, setError] = useState(null);

  const lengths = [
    { id: 'short', name: 'Short', desc: '500-800 words' },
    { id: 'medium', name: 'Medium', desc: '1000-1500 words' },
    { id: 'long', name: 'Long', desc: '2000-3000 words' }
  ];

  const tones = ['informative', 'professional', 'casual', 'technical', 'conversational'];
  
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

  const handleAddKeyword = (e) => {
    e.preventDefault();
    if (keywordInput.trim() && !keywords.includes(keywordInput.trim())) {
      setKeywords([...keywords, keywordInput.trim()]);
      setKeywordInput('');
    }
  };

  const handleRemoveKeyword = (keyword) => {
    setKeywords(keywords.filter((k) => k !== keyword));
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResults([]);

    try {
      const response = await axios.post(
        `${API}/generate/article`,
        { title, keywords, length, tone, language, count },
        { withCredentials: true }
      );
      setResults(response.data.contents);
      onGeneration(response.data.credits_remaining);
    } catch (error) {
      setError(error.response?.data?.detail || 'Failed to generate article');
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
      <h2 className="text-2xl font-bold text-gray-800 mb-6" data-testid="article-title">
        Generate Blog Article
      </h2>

      <form onSubmit={handleGenerate} className="space-y-6">
        {/* Title Input */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Article Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="E.g., 10 Tips for Effective Time Management"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
            required
            data-testid="title-input"
          />
        </div>

        {/* Keywords */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Keywords (Press Enter to add)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={keywordInput}
              onChange={(e) => setKeywordInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddKeyword(e)}
              placeholder="Add keyword..."
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
              data-testid="keyword-input"
            />
            <button
              type="button"
              onClick={handleAddKeyword}
              className="px-6 py-3 bg-gray-200 hover:bg-gray-300 rounded-lg font-medium transition"
              data-testid="add-keyword-btn"
            >
              Add
            </button>
          </div>
          {keywords.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {keywords.map((keyword, index) => (
                <span
                  key={index}
                  className="flex items-center space-x-1 bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-medium"
                  data-testid={`keyword-tag-${index}`}
                >
                  <span>{keyword}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveKeyword(keyword)}
                    className="hover:text-purple-900"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Length Selection */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            Article Length
          </label>
          <div className="grid grid-cols-3 gap-3">
            {lengths.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setLength(l.id)}
                className={`p-4 rounded-lg font-semibold transition ${
                  length === l.id
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                data-testid={`length-${l.id}`}
              >
                <div>{l.name}</div>
                <div className="text-xs mt-1 opacity-80">{l.desc}</div>
              </button>
            ))}
          </div>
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
          disabled={loading || keywords.length === 0}
          className="w-full bg-purple-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition flex items-center justify-center space-x-2"
          data-testid="generate-btn"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Generating Article...</span>
            </>
          ) : (
            <span>Generate Article</span>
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
                <div className="prose max-w-none text-gray-800 max-h-96 overflow-y-auto" data-testid={`generated-content-${index}`}>
                  {content.split('\n').map((line, lineIndex) => (
                    <p key={lineIndex} className="mb-2">{line}</p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ArticleGenerator;
