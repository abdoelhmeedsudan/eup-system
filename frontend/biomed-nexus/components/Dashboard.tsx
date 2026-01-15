import React, { useState } from 'react';
import { MODULES, ICON_MAP } from '../constants';
import { ArrowRight, Search, Filter, Sparkles } from 'lucide-react';
import { ModuleCategory } from '../types';

interface DashboardProps {
  onModuleSelect: (module: ModuleCategory) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onModuleSelect }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredModules = MODULES.filter(module => {
    const query = searchQuery.toLowerCase();
    return (
      module.title.toLowerCase().includes(query) ||
      module.subtitle.toLowerCase().includes(query) ||
      module.description.toLowerCase().includes(query) ||
      module.items.some(item => item.title.toLowerCase().includes(query))
    );
  });

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 h-full overflow-y-auto hide-scrollbar">
      {/* Hero Section */}
      <div className="text-center space-y-6 mb-8 py-12 glass-card rounded-3xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-teal-400 via-cyan-500 to-sky-500"></div>
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-4">
          <Sparkles className="w-4 h-4 text-teal-400" />
          <span className="text-sm text-slate-300">Explore 50+ Interactive Modules</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight relative z-10">
          BioMed <span className="gradient-text">Nexus</span> Market
        </h1>
        <p className="text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed relative z-10">
          The comprehensive marketplace for Biomedical Engineering, Medical Imaging, and Electronics digital products.
        </p>

        {/* Search Bar */}
        <div className="max-w-xl mx-auto relative group z-10 mt-8">
          <div className="absolute -inset-1 bg-gradient-to-r from-teal-400 to-cyan-400 rounded-full blur opacity-20 group-hover:opacity-30 transition duration-200"></div>
          <div className="relative flex items-center bg-slate-800/80 rounded-full border border-slate-700">
            <Search className="ml-5 text-slate-400" size={20} />
            <input
              type="text"
              className="w-full py-4 px-4 text-white placeholder:text-slate-500 focus:outline-none bg-transparent rounded-full"
              placeholder="Search simulators, modules, or topics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button className="mr-2 bg-gradient-to-r from-teal-500 to-cyan-500 text-white px-6 py-2 rounded-full font-medium hover:shadow-lg hover:shadow-teal-500/20 transition">
              Find
            </button>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-20">
        {filteredModules.map((module) => {
          const Icon = ICON_MAP[module.iconName] || ICON_MAP['Layers'];

          return (
            <div
              key={module.id}
              onClick={() => onModuleSelect(module)}
              className="group glass-card rounded-2xl p-6 cursor-pointer hover:border-teal-500/50 hover:shadow-xl hover:shadow-teal-500/10 transition-all duration-300 relative overflow-hidden flex flex-col h-full"
            >
              <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-teal-500/10 to-cyan-500/10 rounded-bl-[100px] -mr-8 -mt-8 transition-transform group-hover:scale-150 duration-700`}></div>

              <div className="flex items-start justify-between mb-6">
                <div className="p-3.5 rounded-xl bg-gradient-to-br from-teal-500/20 to-cyan-500/20 group-hover:scale-110 transition-transform duration-300">
                  <Icon size={28} className="text-teal-400" />
                </div>
                <div className="bg-slate-800 p-2 rounded-full group-hover:bg-teal-500/20 transition-colors">
                   <ArrowRight className="text-slate-500 group-hover:text-teal-400 transition-colors" size={20} />
                </div>
              </div>

              <h3 className="text-xl font-bold text-white mb-2 group-hover:text-teal-400 transition-colors">
                {module.title}
              </h3>
              <p className="text-xs font-bold text-slate-500 mb-4 uppercase tracking-wider">
                {module.subtitle}
              </p>
              <p className="text-slate-400 text-sm leading-relaxed mb-6 line-clamp-2 flex-grow">
                {module.description}
              </p>

              <div className="flex items-center justify-between pt-4 border-t border-slate-700/50 mt-auto">
                <span className="text-xs font-medium px-2.5 py-1 bg-slate-800 text-slate-400 rounded-md group-hover:bg-teal-500/20 group-hover:text-teal-400 transition-colors">
                  {module.items.length} Products
                </span>
                <span className="text-xs font-medium text-teal-500/70">
                   Interactive
                </span>
              </div>
            </div>
          );
        })}
        {filteredModules.length === 0 && (
          <div className="col-span-full text-center py-20 text-slate-500">
            <Filter size={48} className="mx-auto mb-4 opacity-20" />
            <p className="text-lg">No modules found matching "{searchQuery}"</p>
            <button
              onClick={() => setSearchQuery('')}
              className="mt-4 text-teal-400 hover:underline"
            >
              Clear search
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;