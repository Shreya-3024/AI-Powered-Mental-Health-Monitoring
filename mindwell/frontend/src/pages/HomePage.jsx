import React from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiActivity, FiBarChart2, FiMessageCircle, FiHeart, FiShield, FiZap } from 'react-icons/fi';

const features = [
  { icon: FiActivity, title: 'Mood Tracking', desc: 'Log daily moods, emotions, stress, and sleep patterns with intelligent insights.', color: 'from-blue-500 to-cyan-500' },
  { icon: FiBarChart2, title: 'AI Emotion Analysis', desc: 'Advanced NLP analyzes your journal entries to detect emotions and patterns.', color: 'from-violet-500 to-purple-600' },
  { icon: FiMessageCircle, title: 'MindBot Companion', desc: 'Chat with your AI wellness companion for 24/7 emotional support.', color: 'from-emerald-500 to-teal-500' },
  { icon: FiHeart, title: 'Wellness Recommendations', desc: 'Personalized meditation, breathing, and mindfulness exercises.', color: 'from-rose-500 to-pink-600' },
  { icon: FiBarChart2, title: 'Analytics Dashboard', desc: 'Beautiful charts showing your wellness journey over time.', color: 'from-amber-500 to-orange-500' },
  { icon: FiShield, title: 'Crisis Support', desc: 'Immediate access to mental health helplines and emergency contacts.', color: 'from-red-500 to-rose-600' },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-950 text-white overflow-hidden">
      {/* Nav */}
      <nav className="fixed top-0 w-full z-50 backdrop-blur-md border-b border-white/5 bg-gray-950/80">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <span className="text-white font-bold text-xl">M</span>
            </div>
            <span className="text-xl font-bold text-white">MindWell</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/login" className="text-gray-400 hover:text-white transition-colors text-sm font-medium">Sign In</Link>
            <Link to="/register" className="px-5 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl text-white font-medium text-sm hover:shadow-lg hover:shadow-indigo-500/25 transition-all">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-24 px-6">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl animate-pulse-slow" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-600/10 rounded-full blur-3xl animate-pulse-slow" style={{animationDelay: '1s'}} />
          <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-teal-600/8 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm font-medium mb-8">
            <FiZap className="w-4 h-4" />
            AI-Powered Mental Wellness Platform
          </div>
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
            Your Mind, <br />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Our Priority
            </span>
          </h1>
          <p className="text-xl text-gray-400 mb-12 max-w-2xl mx-auto leading-relaxed">
            Track your emotional wellness, analyze your feelings with AI, and receive personalized guidance for a healthier, happier mind.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/register"
              className="group flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl text-white font-semibold text-lg hover:shadow-2xl hover:shadow-indigo-500/25 transition-all hover:-translate-y-0.5">
              Start Your Journey
              <FiArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/emergency"
              className="flex items-center gap-2 px-8 py-4 border border-white/10 rounded-2xl text-gray-300 font-semibold hover:border-white/20 hover:text-white transition-all">
              Emergency Support
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="relative max-w-3xl mx-auto mt-20 grid grid-cols-3 gap-6">
          {[['98%', 'User Satisfaction'], ['24/7', 'AI Support'], ['10+', 'Wellness Tools']].map(([num, label]) => (
            <div key={label} className="text-center p-6 rounded-2xl bg-white/3 border border-white/8">
              <p className="text-3xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">{num}</p>
              <p className="text-gray-500 text-sm mt-1">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-6 bg-gray-900/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Everything you need for mental wellness</h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">A comprehensive platform that combines AI technology with evidence-based mental health practices.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div key={i} className="p-6 rounded-2xl bg-gray-900 border border-white/5 hover:border-indigo-500/20 transition-all group hover:-translate-y-1 duration-300">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <f.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-white font-semibold text-lg mb-2">{f.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="p-12 rounded-3xl bg-gradient-to-br from-indigo-600/20 via-purple-600/20 to-pink-600/20 border border-indigo-500/20">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Ready to prioritize your mental health?</h2>
            <p className="text-gray-400 text-lg mb-8">Join thousands of people on their wellness journey. Free to start, always supportive.</p>
            <Link to="/register"
              className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl text-white font-semibold text-lg hover:shadow-2xl hover:shadow-indigo-500/25 transition-all">
              Begin Free Today <FiArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 px-6 text-center">
        <p className="text-gray-600 text-sm">© 2024 MindWell. Built for mental wellness. Not a substitute for professional medical advice.</p>
      </footer>
    </div>
  );
}
