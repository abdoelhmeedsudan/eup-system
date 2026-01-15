import React, { useState, useEffect } from 'react';
import { ModuleCategory } from './types';
import Dashboard from './components/Dashboard';
import ModuleDetail from './components/ModuleDetail';
import AIChat from './components/AIChat';
import Login from './components/Login';
import Register from './components/Register';
import { APP_NAME } from './constants';
import { isAuthenticated } from './services/apiAuthService';
import { Bot, User, Menu, Settings, Home, LayoutDashboard, Mail, Phone, MessageCircle, GraduationCap, Award, Zap, Heart, Shield, Cpu, Activity, Brain, BookOpen, ChevronRight, Play, Star } from 'lucide-react';

type View = 'landing' | 'login' | 'register' | 'dashboard';

const App: React.FC = () => {
  const [selectedModule, setSelectedModule] = useState<ModuleCategory | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [currentView, setCurrentView] = useState<View>('landing');

  // Handle launch app - check authentication first
  const handleLaunchApp = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    
    if (isAuthenticated()) {
      setCurrentView('dashboard');
    } else {
      setCurrentView('login');
    }
  };

  // Handle login success
  const handleLoginSuccess = () => {
    setCurrentView('dashboard');
  };

  // Handle register success
  const handleRegisterSuccess = () => {
    setCurrentView('dashboard');
  };

  // Switch between login and register
  const handleSwitchToRegister = () => {
    setCurrentView('register');
  };

  const handleSwitchToLogin = () => {
    setCurrentView('login');
  };

  // Go back to landing
  const handleBackToLanding = () => {
    setCurrentView('landing');
  };

  // Landing Page Component
  const LandingHero = () => (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl animate-pulse" style={{animationDelay: '2s'}}></div>
      </div>

      {/* Navbar */}
      <nav className="glass-card border-b border-slate-700/50 sticky top-0 z-50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-12 h-12 bg-gradient-to-br from-teal-400 via-cyan-500 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-teal-500/30 animate-pulse">
                  <Activity className="text-white" size={24} />
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-400 rounded-full border-2 border-slate-900 animate-ping"></div>
              </div>
              <div>
                <span className="text-xl font-bold text-white">
                  BioMed <span className="gradient-text">Nexus</span>
                </span>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest">The BME Hub</p>
              </div>
            </div>
            <div className="hidden md:flex items-center gap-6">
              <a href="#features" className="text-slate-400 hover:text-teal-400 transition font-medium">Features</a>
              <a href="#categories" className="text-slate-400 hover:text-teal-400 transition font-medium">Categories</a>
              <a href="#about" className="text-slate-400 hover:text-teal-400 transition font-medium">About</a>
              <a href="#contact" className="text-slate-400 hover:text-teal-400 transition font-medium">Contact</a>
              <button
                type="button"
                onClick={handleLaunchApp}
                className="px-6 py-2.5 bg-gradient-to-r from-teal-500 via-cyan-500 to-emerald-500 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-teal-500/30 transition-all glow-button flex items-center gap-2 cursor-pointer"
              >
                <Play size={16} />
                Launch App
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="flex-1 flex items-center justify-center px-6 py-16 relative">
        <div className="max-w-6xl mx-auto text-center relative z-10">
          {/* Badge */}
          <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-gradient-to-r from-teal-500/10 to-cyan-500/10 border border-teal-500/20 mb-8 backdrop-blur-sm">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
              <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
              <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
              <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
              <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
            </div>
            <span className="text-sm text-teal-300 font-medium">Trusted by 10,000+ BME Students Worldwide</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold mb-6 leading-tight">
            <span className="text-white">The Future of</span>
            <br />
            <span className="bg-gradient-to-r from-teal-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent">
              Biomedical Engineering
            </span>
            <br />
            <span className="text-white">Education</span>
          </h1>

          <p className="text-xl text-slate-400 max-w-3xl mx-auto mb-10 leading-relaxed">
            Empowering the next generation of biomedical engineers with cutting-edge virtual labs,
            AI-powered diagnostics, and interactive simulations for medical imaging, signal processing, and healthcare technology.
          </p>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12 max-w-4xl mx-auto">
            {[
              { value: '9+', label: 'Categories', icon: BookOpen, color: 'from-teal-500 to-cyan-500' },
              { value: '50+', label: 'Modules', icon: Cpu, color: 'from-cyan-500 to-blue-500' },
              { value: '10K+', label: 'Students', icon: GraduationCap, color: 'from-blue-500 to-purple-500' },
              { value: '24/7', label: 'Access', icon: Zap, color: 'from-purple-500 to-pink-500' },
            ].map((stat) => (
              <div key={stat.label} className="group relative">
                <div className="absolute inset-0 bg-gradient-to-r opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl blur-xl" style={{background: `linear-gradient(135deg, var(--tw-gradient-stops))`}}></div>
                <div className="relative glass-card px-6 py-5 rounded-2xl border border-slate-700/50 hover:border-teal-500/50 transition-all duration-300 group-hover:scale-105">
                  <stat.icon className={`w-6 h-6 mx-auto mb-2 bg-gradient-to-r ${stat.color} bg-clip-text`} style={{color: 'rgb(45, 212, 191)'}} />
                  <div className="text-3xl font-bold text-white mb-1">{stat.value}</div>
                  <div className="text-sm text-slate-400">{stat.label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              type="button"
              onClick={handleLaunchApp}
              className="group flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-teal-500 via-cyan-500 to-emerald-500 text-white font-semibold rounded-xl hover:shadow-2xl hover:shadow-teal-500/30 transition-all duration-300 glow-button cursor-pointer"
            >
              <LayoutDashboard size={22} />
              Explore Modules
              <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-6 relative">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-teal-400 font-semibold text-sm uppercase tracking-widest">Why Choose Us</span>
            <h2 className="text-4xl font-bold text-white mt-3 mb-4">
              Powerful Features for <span className="gradient-text">Modern BME Education</span>
            </h2>
            <p className="text-slate-400 max-w-2xl mx-auto">
              Experience the most comprehensive biomedical engineering learning platform with cutting-edge technology
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: Brain, title: 'AI-Powered Learning', desc: 'Gemini AI assistant provides instant help, intelligent analysis, and personalized learning paths', color: 'from-violet-500 to-purple-500' },
              { icon: Activity, title: 'Virtual Simulations', desc: 'High-fidelity simulations for X-ray, CT, MRI, ECG, and medical device systems', color: 'from-teal-500 to-cyan-500' },
              { icon: Cpu, title: 'Interactive Labs', desc: 'Hands-on electronics, signal processing, and circuit design experiments', color: 'from-emerald-500 to-green-500' },
              { icon: Heart, title: 'Biomedical Systems', desc: 'Comprehensive modules on human anatomy, physiology, and medical instrumentation', color: 'from-rose-500 to-pink-500' },
              { icon: Shield, title: 'Quality Assurance', desc: 'Healthcare technology management, maintenance tracking, and equipment QA', color: 'from-amber-500 to-orange-500' },
              { icon: Award, title: 'Certification Ready', desc: 'Prepare for professional certifications with industry-aligned curriculum', color: 'from-blue-500 to-indigo-500' },
            ].map((f) => (
              <div key={f.title} className="group glass-card p-8 rounded-2xl border border-slate-700/50 hover:border-teal-500/30 transition-all duration-500 hover:scale-[1.02] hover:shadow-xl hover:shadow-teal-500/10">
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                  <f.icon className="text-white" size={28} />
                </div>
                <h3 className="text-xl font-bold text-white mb-3 group-hover:text-teal-400 transition-colors">{f.title}</h3>
                <p className="text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Preview */}
      <section id="categories" className="py-20 px-6 bg-slate-900/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-cyan-400 font-semibold text-sm uppercase tracking-widest">Our Modules</span>
            <h2 className="text-4xl font-bold text-white mt-3 mb-4">
              Explore <span className="gradient-text">9 Specialized Categories</span>
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[
              { name: 'RadSim Pro', desc: 'Medical Imaging', icon: '🔬' },
              { name: 'NeuroScan AI', desc: 'AI Diagnostics', icon: '🧠' },
              { name: 'CircuitMed', desc: 'Electronics', icon: '⚡' },
              { name: 'SignalLab', desc: 'Signal Processing', icon: '📊' },
              { name: 'AssetGuard', desc: 'HTM Systems', icon: '🛡️' },
              { name: 'MaintMaster', desc: 'Equipment QA', icon: '🔧' },
              { name: 'BioMechanix', desc: '3D Anatomy', icon: '💪' },
              { name: 'MedLibrary', desc: 'Digital Archive', icon: '📚' },
            ].map((cat) => (
              <div key={cat.name} className="glass-card p-5 rounded-xl border border-slate-700/50 hover:border-cyan-500/30 transition-all hover:scale-105 cursor-pointer group">
                <span className="text-3xl mb-3 block">{cat.icon}</span>
                <h4 className="font-bold text-white group-hover:text-cyan-400 transition-colors">{cat.name}</h4>
                <p className="text-sm text-slate-500">{cat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <span className="text-emerald-400 font-semibold text-sm uppercase tracking-widest">About The Developer</span>
          <h2 className="text-4xl font-bold text-white mt-3 mb-8">
            Created with <Heart className="inline text-rose-500 fill-rose-500" size={32} /> for BME Education
          </h2>
          <div className="glass-card p-8 rounded-3xl border border-slate-700/50">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-teal-400 via-cyan-500 to-emerald-500 flex items-center justify-center shadow-xl shadow-teal-500/30">
              <GraduationCap className="text-white" size={48} />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">Dr. Mohammed Yagoub Esmail</h3>
            <p className="text-teal-400 font-medium mb-4">Sudan University of Science and Technology (SUST)</p>
            <p className="text-slate-400 mb-2">Department of Biomedical Engineering</p>
            <div className="flex items-center justify-center gap-2 text-slate-500">
              <Award size={16} />
              <span>Researcher | Educator | Innovator</span>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-16 px-6 bg-gradient-to-r from-teal-900/20 via-cyan-900/20 to-emerald-900/20">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <span className="text-cyan-400 font-semibold text-sm uppercase tracking-widest">Get In Touch</span>
            <h2 className="text-3xl font-bold text-white mt-3">Contact & Support</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            <a href="mailto:mohammedyagoubesmail@gmail.com" className="glass-card p-6 rounded-2xl border border-slate-700/50 hover:border-teal-500/50 transition-all group text-center">
              <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Mail className="text-white" size={24} />
              </div>
              <h4 className="font-semibold text-white mb-1">Email</h4>
              <p className="text-sm text-slate-400 break-all">mohammedyagoubesmail@gmail.com</p>
            </a>
            <a href="tel:+249912867327" className="glass-card p-6 rounded-2xl border border-slate-700/50 hover:border-cyan-500/50 transition-all group text-center">
              <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Phone className="text-white" size={24} />
              </div>
              <h4 className="font-semibold text-white mb-1">Phone</h4>
              <p className="text-sm text-slate-400">+249 912 867 327</p>
            </a>
            <a href="https://wa.me/966538076790" target="_blank" rel="noopener noreferrer" className="glass-card p-6 rounded-2xl border border-slate-700/50 hover:border-emerald-500/50 transition-all group text-center">
              <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-gradient-to-br from-emerald-500 to-green-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                <MessageCircle className="text-white" size={24} />
              </div>
              <h4 className="font-semibold text-white mb-1">WhatsApp</h4>
              <p className="text-sm text-slate-400">+966 538 076 790</p>
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-10 px-6 bg-slate-950">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-teal-400 via-cyan-500 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg">
                <Activity className="text-white" size={20} />
              </div>
              <div>
                <span className="font-bold text-white">BioMed Nexus</span>
                <p className="text-xs text-slate-500">The Biomedical Engineering Hub</p>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <a href="mailto:mohammedyagoubesmail@gmail.com" className="text-slate-400 hover:text-teal-400 transition">
                <Mail size={20} />
              </a>
              <a href="tel:+249912867327" className="text-slate-400 hover:text-cyan-400 transition">
                <Phone size={20} />
              </a>
              <a href="https://wa.me/966538076790" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-emerald-400 transition">
                <MessageCircle size={20} />
              </a>
            </div>
          </div>
          <div className="border-t border-slate-800 pt-8 text-center">
            <p className="text-slate-400 mb-2">
              Developed by <span className="text-teal-400 font-semibold">Dr. Mohammed Yagoub Esmail</span>
            </p>
            <p className="text-slate-500 text-sm mb-2">
              Sudan University of Science and Technology (SUST) - Department of Biomedical Engineering
            </p>
            <p className="text-slate-600 text-sm">
              © 2025 BioMed Nexus. All rights reserved. |
              <a href="mailto:mohammedyagoubesmail@gmail.com" className="text-slate-500 hover:text-teal-400 transition ml-1">
                mohammedyagoubesmail@gmail.com
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );

  // Check authentication when trying to access dashboard
  useEffect(() => {
    if (currentView === 'dashboard' && !isAuthenticated()) {
      // If user is not authenticated and trying to access dashboard, redirect to login
      setCurrentView('login');
    }
  }, [currentView]);

  // Render based on current view
  if (currentView === 'login') {
    return (
      <Login
        onSuccess={handleLoginSuccess}
        onBack={handleBackToLanding}
        onSwitchToRegister={handleSwitchToRegister}
      />
    );
  }

  if (currentView === 'register') {
    return (
      <Register
        onSuccess={handleRegisterSuccess}
        onBack={handleBackToLanding}
        onSwitchToLogin={handleSwitchToLogin}
      />
    );
  }

  if (currentView === 'landing') {
    return <LandingHero />;
  }

  // Dashboard view - check authentication
  if (!isAuthenticated()) {
    setCurrentView('login');
    return null;
  }

  return (
    <div className="flex h-screen overflow-hidden font-sans">
      {/* Sidebar */}
      <div className="w-20 bg-slate-900 border-r border-slate-800 flex flex-col items-center py-6 gap-8 z-20">
        <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg shadow-teal-500/30">
          <span className="text-white font-bold text-xl">B</span>
        </div>

        <div className="flex-1 flex flex-col gap-4 w-full items-center">
          <button
            onClick={() => setCurrentView('landing')}
            className="p-3 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition"
            title="Home"
          >
            <Home size={24} />
          </button>
          <button
            onClick={() => setSelectedModule(null)}
            className={`p-3 rounded-xl transition ${!selectedModule ? 'bg-teal-500/20 text-teal-400' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
            title="Modules"
          >
            <Menu size={24} />
          </button>
          <div className="w-8 h-[1px] bg-slate-800"></div>
          <button className="p-3 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition" title="Profile">
            <User size={24} />
          </button>
          <button className="p-3 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition" title="Settings">
            <Settings size={24} />
          </button>
        </div>

        <button
          onClick={() => setIsChatOpen(!isChatOpen)}
          className={`p-3 rounded-xl transition-all duration-300 ${isChatOpen ? 'bg-gradient-to-br from-teal-500 to-cyan-500 text-white shadow-lg shadow-teal-500/40' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
          title="AI Assistant"
        >
          <Bot size={24} />
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden relative bg-slate-900">
        {/* Top Bar */}
        <div className="h-16 bg-slate-900/80 backdrop-blur-xl border-b border-slate-800 flex items-center justify-between px-8 z-10">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-slate-500">Application /</span>
            <span className="text-sm font-semibold text-white">{selectedModule ? selectedModule.title : 'Dashboard'}</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-sm font-medium text-slate-500">
              v2.4.0 <span className="mx-2">•</span> {APP_NAME}
            </div>
          </div>
        </div>

        {/* View Switcher */}
        <div className="flex-1 overflow-hidden relative">
          {selectedModule ? (
            <ModuleDetail
              module={selectedModule}
              onBack={() => setSelectedModule(null)}
            />
          ) : (
            <div className="h-full overflow-y-auto hide-scrollbar">
              <Dashboard onModuleSelect={setSelectedModule} />
            </div>
          )}
        </div>
      </div>

      {/* Chat Component */}
      <AIChat isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
    </div>
  );
};

export default App;
