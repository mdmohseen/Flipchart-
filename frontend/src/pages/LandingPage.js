import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Video, Zap, Play } from 'lucide-react';
import { Button } from '../components/ui/button';

export default function LandingPage() {
  const navigate = useNavigate();

  const features = [
    {
      icon: <Video className="w-8 h-8" />,
      title: 'AI Video Generation',
      description: 'Transform text prompts into stunning videos using Sora 2 technology'
    },
    {
      icon: <Sparkles className="w-8 h-8" />,
      title: 'Audio Narration',
      description: 'Automatic voice narration that perfectly matches your content'
    },
    {
      icon: <Zap className="w-8 h-8" />,
      title: 'Lightning Fast',
      description: 'Generate professional videos in minutes, not hours'
    }
  ];

  return (
    <div className="min-h-screen bg-[#050505] text-white relative overflow-hidden">
      {/* Hero Glow Effect */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] hero-glow pointer-events-none" />
      
      {/* Navigation */}
      <nav className="relative z-10 px-6 md:px-12 lg:px-24 py-8">
        <div className="flex justify-between items-center">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-2xl md:text-3xl font-black" style={{ fontFamily: 'Outfit, sans-serif' }}>
              Express <span className="text-[#6366F1]">Animate</span>
            </h1>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Button
              data-testid="nav-gallery-btn"
              onClick={() => navigate('/gallery')}
              variant="ghost"
              className="hover:bg-white/5"
            >
              Gallery
            </Button>
          </motion.div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative z-10 px-6 md:px-12 lg:px-24 pt-20 md:pt-32 pb-32">
        <div className="max-w-5xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h2
              className="text-4xl sm:text-5xl lg:text-6xl font-black mb-8 leading-tight"
              style={{ fontFamily: 'Outfit, sans-serif', letterSpacing: '-0.02em' }}
            >
              Create Studio-Quality
              <br />
              <span className="text-[#6366F1]">Animated Videos</span>
              <br />
              from Text
            </h2>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-base md:text-lg text-gray-400 mb-12 max-w-2xl mx-auto leading-relaxed"
            style={{ fontFamily: 'Manrope, sans-serif' }}
          >
            Transform your ideas into captivating videos with AI-powered animation and audio.
            Simply describe what you want, and let Express Animate bring it to life.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <Button
              data-testid="hero-start-creating-btn"
              onClick={() => navigate('/studio')}
              className="bg-[#6366F1] hover:bg-[#5558E3] text-white px-10 py-7 rounded-full text-lg font-bold shadow-[0_0_40px_-10px_rgba(99,102,241,0.5)] hover:shadow-[0_0_50px_-5px_rgba(99,102,241,0.7)] transition-all duration-300"
              style={{ fontFamily: 'Manrope, sans-serif' }}
            >
              <Play className="w-6 h-6 mr-3" />
              Start Creating
            </Button>
          </motion.div>
        </div>

        {/* Hero Image */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.6 }}
          className="mt-24 max-w-6xl mx-auto"
        >
          <div className="glass-card rounded-xl overflow-hidden shadow-[0_20px_40px_-10px_rgba(0,0,0,0.5)]">
            <img
              src="https://images.unsplash.com/photo-1763259373398-6bc4561ad7e5?crop=entropy&cs=srgb&fm=jpg&q=85"
              alt="Express Animate Studio"
              className="w-full h-auto"
            />
          </div>
        </motion.div>
      </div>

      {/* Features Section */}
      <div className="relative z-10 px-6 md:px-12 lg:px-24 py-32">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-20"
          >
            <h3
              className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6"
              style={{ fontFamily: 'Outfit, sans-serif' }}
            >
              Powerful Features
            </h3>
            <p className="text-lg text-gray-400" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Everything you need to create professional animated videos
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: index * 0.2 }}
                whileHover={{ scale: 1.02, y: -5 }}
                className="glass-card p-10 rounded-xl hover:shadow-[0_0_40px_-10px_rgba(99,102,241,0.3)] transition-all duration-300"
              >
                <div className="text-[#6366F1] mb-6">{feature.icon}</div>
                <h4
                  className="text-xl font-bold mb-4"
                  style={{ fontFamily: 'Outfit, sans-serif' }}
                >
                  {feature.title}
                </h4>
                <p className="text-gray-400" style={{ fontFamily: 'Manrope, sans-serif' }}>
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="relative z-10 px-6 md:px-12 lg:px-24 py-32">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="glass-card p-16 rounded-2xl"
          >
            <h3
              className="text-3xl md:text-4xl font-bold mb-6"
              style={{ fontFamily: 'Outfit, sans-serif' }}
            >
              Ready to Create Magic?
            </h3>
            <p className="text-lg text-gray-400 mb-10" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Start generating stunning animated videos with AI in minutes
            </p>
            <Button
              data-testid="cta-get-started-btn"
              onClick={() => navigate('/studio')}
              className="bg-[#6366F1] hover:bg-[#5558E3] text-white px-10 py-7 rounded-full text-lg font-bold shadow-[0_0_40px_-10px_rgba(99,102,241,0.5)] hover:shadow-[0_0_50px_-5px_rgba(99,102,241,0.7)] transition-all duration-300"
            >
              Get Started Now
            </Button>
          </motion.div>
        </div>
      </div>

      {/* Footer */}
      <footer className="relative z-10 px-6 md:px-12 lg:px-24 py-12 border-t border-white/10">
        <div className="max-w-7xl mx-auto text-center text-gray-500" style={{ fontFamily: 'Manrope, sans-serif' }}>
          <p>© 2024 Express Animate. Powered by AI.</p>
        </div>
      </footer>
    </div>
  );
}