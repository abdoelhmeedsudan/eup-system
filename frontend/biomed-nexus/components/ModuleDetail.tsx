import React, { useState } from 'react';
import { ModuleCategory, SubModule } from '../types';
import { ICON_MAP } from '../constants';
import { ArrowLeft, Play, FileText, Globe, Box, Activity, Zap, Aperture, Cuboid, Download, Star, Info } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface ModuleDetailProps {
  module: ModuleCategory;
  onBack: () => void;
}

// Dummy data for SignalLab simulation visualization
const dummySignalData = Array.from({ length: 50 }, (_, i) => ({
  time: i,
  value: Math.sin(i * 0.5) + Math.random() * 0.2
}));

const ModuleDetail: React.FC<ModuleDetailProps> = ({ module, onBack }) => {
  const Icon = ICON_MAP[module.iconName] || ICON_MAP['Layers'];
  const [activeItem, setActiveItem] = useState<SubModule | null>(null);

  const getIconForType = (type: string) => {
    switch (type) {
      case 'app': return <Box size={16} />;
      case 'sim': return <Play size={16} />;
      case 'portal': return <Globe size={16} />;
      default: return <FileText size={16} />;
    }
  };

  const getBadgeColor = (type: string) => {
    switch (type) {
      case 'app': return 'bg-purple-500/20 text-purple-400';
      case 'sim': return 'bg-orange-500/20 text-orange-400';
      case 'portal': return 'bg-teal-500/20 text-teal-400';
      default: return 'bg-slate-700 text-slate-400';
    }
  };

  const renderPreview = () => {
    if (!activeItem) return null;
    
    // RadSim Pro (ID 2) - Imaging Preview
    if (module.id === '2' && (activeItem.type === 'sim' || activeItem.type === 'app')) {
      return (
        <div className="bg-slate-900 rounded-2xl overflow-hidden shadow-lg border border-slate-800 relative group">
          <div className="absolute top-4 right-4 bg-black/50 backdrop-blur px-3 py-1 rounded-full text-xs text-white border border-white/10 flex items-center gap-2">
            <Aperture size={12} /> Live Render
          </div>
          <div className="grid grid-cols-2 gap-0.5 opacity-80 group-hover:opacity-100 transition duration-500">
             <div className="bg-slate-800 h-32 flex items-center justify-center border-r border-b border-black/20">
                <div className="w-16 h-16 rounded-full border-4 border-slate-700/50 animate-pulse"></div>
             </div>
             <div className="bg-slate-800 h-32 flex items-center justify-center border-b border-black/20">
                <div className="w-12 h-20 bg-slate-700/50 rounded-lg"></div>
             </div>
             <div className="bg-slate-800 h-32 flex items-center justify-center border-r border-black/20">
                <div className="w-20 h-20 bg-slate-700/50 rounded-full flex items-center justify-center">
                    <div className="w-10 h-10 bg-black/30 rounded-full"></div>
                </div>
             </div>
             <div className="bg-slate-800 h-32 flex items-center justify-center">
                <div className="grid grid-cols-3 gap-1">
                   {[1,2,3,4,5,6,7,8,9].map(i => <div key={i} className="w-4 h-4 bg-slate-700/50 rounded-sm"></div>)}
                </div>
             </div>
          </div>
          <div className="p-4 bg-slate-900 text-slate-400 text-xs flex justify-between items-center">
            <span>DICOM Viewer v3.0</span>
            <div className="flex gap-2">
                <div className="w-20 h-1 bg-slate-700 rounded-full">
                    <div className="w-1/2 h-full bg-blue-500 rounded-full"></div>
                </div>
            </div>
          </div>
        </div>
      );
    }

    // CircuitMed (ID 4) - Electronics Preview
    if (module.id === '4' && (activeItem.type === 'sim' || activeItem.type === 'app')) {
      return (
        <div className="bg-[#1e293b] p-6 rounded-2xl shadow-lg border border-slate-700 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
          <h3 className="text-emerald-400 text-sm font-mono mb-4 flex items-center gap-2">
            <Zap size={16} /> Circuit Simulation Active
          </h3>
          <div className="h-48 relative border border-slate-700/50 rounded-lg bg-[#0f172a] p-4 font-mono text-xs text-slate-500">
             <div className="absolute top-1/2 left-10 w-12 h-12 border-2 border-emerald-500/50 rounded-full flex items-center justify-center">V1</div>
             <div className="absolute top-1/2 left-22 w-20 h-0.5 bg-emerald-500/30"></div>
             <div className="absolute top-1/2 left-44 w-8 h-8 border border-slate-600 rotate-45"></div>
             <div className="absolute bottom-4 right-4 text-emerald-500">
                Output: 5.02V <br/>
                Current: 20mA
             </div>
             <div className="absolute top-4 right-4 text-slate-600">
                <div className="flex gap-1 mb-1"><div className="w-2 h-2 rounded-full bg-red-500"></div> Error</div>
                <div className="flex gap-1"><div className="w-2 h-2 rounded-full bg-emerald-500"></div> Stable</div>
             </div>
          </div>
        </div>
      );
    }

    // SignalLab (ID 5) - Chart Preview (Existing)
    if (module.id === '5' && activeItem.type === 'sim') {
      return (
        <div className="glass-card p-6 rounded-2xl">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-white">
            <Activity size={20} className="text-rose-500"/>
            Real-time Signal Analysis
          </h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dummySignalData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="time" hide />
                <YAxis hide domain={['auto', 'auto']} />
                <Tooltip
                    contentStyle={{ borderRadius: '8px', border: 'none', backgroundColor: '#1e293b', color: '#fff' }}
                />
                <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#14b8a6"
                    strokeWidth={2}
                    dot={false}
                    animationDuration={1500}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-between items-center mt-4 text-xs text-slate-400 font-mono">
             <span>Freq: 1.2Hz</span>
             <span>Amp: 0.8mV</span>
             <span>Lead: II</span>
          </div>
        </div>
      );
    }

    // BioMechanix 3D (ID 8) - 3D Preview
    if (module.id === '8') {
        return (
            <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-6 rounded-2xl shadow-lg border border-slate-700 text-center relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.05),transparent)]"></div>
                <Cuboid size={48} className="mx-auto text-blue-400 mb-4 animate-bounce" />
                <h3 className="text-white font-medium mb-2">3D Interactive Model</h3>
                <p className="text-slate-400 text-sm mb-4">Rotate, Zoom, and Dissect anatomical structures in real-time.</p>
                <div className="inline-flex items-center gap-2 bg-white/10 px-3 py-1 rounded-full text-xs text-blue-200 border border-white/5">
                    <Globe size={10} /> WebGL Enabled
                </div>
            </div>
        )
    }

    // Default Placeholder
    return (
        <div className="glass-card p-8 rounded-2xl text-center border-dashed border-slate-700">
             <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-500">
                {getIconForType(activeItem.type)}
             </div>
             <p className="text-slate-500 text-sm">Preview not available for this item type.</p>
        </div>
    );
  };

  return (
    <div className="h-full flex flex-col bg-slate-900">
      {/* Header */}
      <div className="glass-card border-b border-slate-800 px-8 py-6 flex items-center gap-6 sticky top-0 z-10">
        <button
          onClick={onBack}
          className="p-2 hover:bg-white/5 rounded-full text-slate-400 hover:text-white transition"
        >
          <ArrowLeft size={24} />
        </button>
        <div className="p-3.5 rounded-xl bg-gradient-to-br from-teal-500/20 to-cyan-500/20">
          <Icon size={32} className="text-teal-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">{module.title}</h1>
          <div className="flex items-center gap-2 mt-1">
             <span className="text-slate-400 text-sm">{module.subtitle}</span>
             <span className="w-1 h-1 bg-slate-600 rounded-full"></span>
             <div className="flex items-center gap-0.5 text-yellow-400">
                <Star size={12} fill="currentColor" />
                <Star size={12} fill="currentColor" />
                <Star size={12} fill="currentColor" />
                <Star size={12} fill="currentColor" />
                <Star size={12} fill="currentColor" className="text-yellow-600" />
             </div>
             <span className="text-xs text-slate-500 font-medium">(4.8)</span>
          </div>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar List */}
        <div className="w-1/3 min-w-[300px] glass-card border-r border-slate-800 overflow-y-auto hide-scrollbar">
          <div className="p-4 space-y-2">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider px-3 mb-3 mt-2 flex justify-between items-center">
                <span>Product Content</span>
                <span className="bg-slate-800 text-slate-400 px-2 py-0.5 rounded text-[10px]">{module.items.length} Items</span>
            </h3>
            {module.items.map((item, idx) => (
              <button
                key={idx}
                onClick={() => setActiveItem(item)}
                className={`w-full text-left p-4 rounded-xl transition-all duration-200 border group ${
                  activeItem === item
                    ? 'bg-teal-500/10 border-teal-500/30 ring-1 ring-teal-500/20'
                    : 'bg-transparent border-transparent hover:bg-white/5 hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className={`font-medium text-sm transition-colors ${activeItem === item ? 'text-teal-400' : 'text-slate-300 group-hover:text-white'}`}>
                    {item.title}
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide whitespace-nowrap ${getBadgeColor(item.type)}`}>
                    {item.type}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8 bg-slate-900 scroll-smooth hide-scrollbar">
          {activeItem ? (
            <div className="max-w-4xl mx-auto space-y-6">
              <div className="glass-card p-8 rounded-2xl">
                <div className="flex items-center gap-4 mb-6 pb-6 border-b border-slate-700/50">
                    <div className={`p-3 rounded-xl ${getBadgeColor(activeItem.type)}`}>
                        {getIconForType(activeItem.type)}
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-white leading-tight">{activeItem.title}</h2>
                        <p className="text-slate-500 text-sm mt-1">Version 2.4.0 • Updated 2 days ago</p>
                    </div>
                </div>

                <div className="mb-8">
                    <p className="text-slate-400 leading-relaxed text-lg">
                    This academic resource provides comprehensive tools for <strong className="text-white">{module.title}</strong>.
                    Designed for biomedical engineering professionals and students, it offers interactive components
                    to master complex concepts in {activeItem.type === 'sim' ? 'simulation' : 'theory'}.
                    </p>
                </div>

                <div className="flex flex-wrap gap-4">
                  <button className="flex items-center gap-2 bg-gradient-to-r from-teal-500 to-cyan-500 text-white px-8 py-3 rounded-xl hover:shadow-lg hover:shadow-teal-500/20 transition font-semibold glow-button">
                    {activeItem.type === 'sim' ? <Play size={20} /> : <Box size={20} />}
                    {activeItem.type === 'sim' ? 'Launch Simulation' : 'Open Application'}
                  </button>
                  <button className="flex items-center gap-2 px-6 py-3 glass rounded-xl hover:bg-white/10 text-white font-medium transition">
                    <Download size={20} />
                    Download Resources
                  </button>
                </div>
              </div>

              {/* Dynamic Preview Section */}
              {renderPreview()}

               {/* Technical Specs & Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="glass-card p-6 rounded-2xl">
                   <h4 className="font-semibold text-white mb-4 flex items-center gap-2">
                     <Info size={18} className="text-teal-400" /> System Requirements
                   </h4>
                   <ul className="text-sm text-slate-400 space-y-3">
                      <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-teal-400 rounded-full"></div>Modern Web Browser (Chrome, Edge, Firefox)</li>
                      <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-teal-400 rounded-full"></div>WebGL 2.0 Support</li>
                      <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-teal-400 rounded-full"></div>Minimum 4GB RAM (8GB Recommended)</li>
                      <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-teal-400 rounded-full"></div>Active Internet Connection</li>
                   </ul>
                </div>
                <div className="glass-card p-6 rounded-2xl">
                   <h4 className="font-semibold text-white mb-4 flex items-center gap-2">
                     <Globe size={18} className="text-purple-400" /> Learning Outcomes
                   </h4>
                    <ul className="text-sm text-slate-400 space-y-3">
                      <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-purple-400 rounded-full"></div>Master core engineering principles</li>
                      <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-purple-400 rounded-full"></div>Analyze complex diagnostic data</li>
                      <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-purple-400 rounded-full"></div>Design and troubleshoot medical systems</li>
                   </ul>
                </div>
              </div>

            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-500">
              <div className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center mb-6">
                  <Box size={48} className="text-slate-600" />
              </div>
              <p className="text-xl font-medium text-slate-400">Select a product to view details</p>
              <p className="text-sm text-slate-500 mt-2">Choose from the list on the left to get started</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ModuleDetail;