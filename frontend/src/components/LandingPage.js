import React from 'react';
import { Sparkles, Zap, TrendingUp, MessageSquare, FileText, Package } from 'lucide-react';

const LandingPage = () => {
  const redirectUrl = `${window.location.origin}/dashboard`;
  const authUrl = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;

  const features = [
    {
      icon: <MessageSquare className="w-8 h-8" />,
      title: 'Social Media Posts',
      description: 'Create engaging posts for LinkedIn, Twitter, Facebook, and Instagram in seconds'
    },
    {
      icon: <FileText className="w-8 h-8" />,
      title: 'Blog Articles',
      description: 'Generate SEO-optimized blog articles with custom length and tone'
    },
    {
      icon: <Package className="w-8 h-8" />,
      title: 'Product Descriptions',
      description: 'Write compelling product descriptions that convert visitors to customers'
    }
  ];

  const benefits = [
    { icon: <Zap />, text: 'Generate content in seconds' },
    { icon: <TrendingUp />, text: 'Boost productivity 10x' },
    { icon: <Sparkles />, text: 'Professional quality output' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700">
      {/* Header */}
      <header className="container mx-auto px-6 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-8 h-8 text-yellow-300" />
            <h1 className="text-2xl font-bold text-white">ContentAI</h1>
          </div>
          <a
            href={authUrl}
            className="px-6 py-2 bg-white text-purple-600 rounded-lg font-semibold hover:bg-gray-100 transition duration-200"
            data-testid="header-login-btn"
          >
            Sign In
          </a>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-6 py-20 text-center">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6" data-testid="hero-title">
            AI-Powered Content Generation
            <br />
            <span className="text-yellow-300">Made Simple</span>
          </h1>
          <p className="text-xl text-white/90 mb-10 max-w-2xl mx-auto" data-testid="hero-description">
            Create high-quality social media posts, blog articles, and product descriptions in seconds with AI.
            No more writer's block. No more hours of writing.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <a
              href={authUrl}
              className="px-8 py-4 bg-white text-purple-600 rounded-lg font-bold text-lg hover:bg-gray-100 transition duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
              data-testid="hero-cta-btn"
            >
              Get Started Free
            </a>
            <div className="flex items-center space-x-2 text-white">
              <Sparkles className="w-5 h-5 text-yellow-300" />
              <span className="font-semibold">50 Free Credits</span>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Bar */}
      <section className="container mx-auto px-6 py-12">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {benefits.map((benefit, index) => (
              <div key={index} className="flex items-center space-x-3 text-white justify-center">
                <div className="text-yellow-300">{benefit.icon}</div>
                <span className="font-semibold">{benefit.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-white mb-4" data-testid="features-title">
            Everything You Need to Create Amazing Content
          </h2>
          <p className="text-xl text-white/90">Powered by advanced AI technology</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 hover:bg-white/20 transition duration-200 transform hover:-translate-y-2"
              data-testid={`feature-card-${index}`}
            >
              <div className="text-yellow-300 mb-4">{feature.icon}</div>
              <h3 className="text-2xl font-bold text-white mb-3">{feature.title}</h3>
              <p className="text-white/80">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-6 py-20">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-12 text-center max-w-4xl mx-auto">
          <h2 className="text-4xl font-bold text-white mb-6" data-testid="cta-title">
            Ready to Transform Your Content Creation?
          </h2>
          <p className="text-xl text-white/90 mb-8">
            Join thousands of content creators who save hours every week
          </p>
          <a
            href={authUrl}
            className="inline-block px-10 py-4 bg-yellow-400 text-purple-900 rounded-lg font-bold text-lg hover:bg-yellow-300 transition duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
            data-testid="cta-btn"
          >
            Start Creating Now - It's Free!
          </a>
          <p className="text-white/70 mt-4 text-sm">No credit card required • 50 free generations</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-6 py-8 text-center text-white/70">
        <p>© 2025 ContentAI. Powered by advanced AI technology.</p>
      </footer>
    </div>
  );
};

export default LandingPage;
