import React, { useState } from 'react';
import { getAI } from '../api';
import { Sparkles, RefreshCw, Cpu, CheckSquare, Target, Lightbulb, AlertTriangle, FileText, Activity } from 'lucide-react';

const AIInsightsPanel = ({ file }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [insights, setInsights] = useState(null);

  const fetchInsights = async () => {
    if (!file) return;
    setLoading(true);
    setError('');
    
    try {
      const data = await getAI(file);
      // data is now already a parsed JSON dictionary natively matching the required schema!
      setInsights(data);
    } catch (err) {
      setError('AI insights unavailable right now. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  if (!insights && !loading && !error) {
    return (
      <div className="w-full mt-10 bg-gradient-to-br from-indigo-900/40 via-purple-900/20 to-gray-900 border border-indigo-500/20 rounded-3xl p-10 flex flex-col items-center justify-center text-center shadow-lg shadow-indigo-500/10 backdrop-blur-sm relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -mr-20 -mt-20 transition-transform group-hover:scale-110"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl -ml-20 -mb-20"></div>

        <div className="p-4 bg-indigo-500/10 rounded-2xl mb-6 ring-1 ring-indigo-500/30 z-10 transition-transform group-hover:scale-110 duration-500">
          <Sparkles className="w-12 h-12 text-indigo-400" />
        </div>
        <h3 className="text-2xl font-bold text-white mb-3 z-10 tracking-tight">Want expert guidance on this dataset?</h3>
        <p className="text-gray-300 mb-8 max-w-lg z-10 text-lg leading-relaxed">Our AI Data Science Mentor can deeply analyze these statistical boundaries and recommend exactly what you should build next.</p>
        <button 
          onClick={fetchInsights}
          className="px-8 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl transition-all shadow-lg shadow-indigo-600/20 flex items-center z-10 hover:shadow-indigo-500/40 active:scale-95 text-lg"
        >
          <Sparkles className="w-5 h-5 mr-3" />
          Get AI Insights
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="w-full mt-10 bg-gray-900/50 border border-indigo-500/30 rounded-3xl p-10 shadow-sm relative overflow-hidden">
        <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/5 to-transparent"></div>
        
        <div className="flex items-center justify-center mb-12 mt-4 relative z-10">
          <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin mr-4" />
          <h3 className="text-2xl font-medium text-white tracking-tight">DataSense is parsing the strict JSON Analytics...</h3>
        </div>
        
        <div className="space-y-8 relative z-10">
          <div className="h-28 bg-gray-800/80 rounded-2xl w-full"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             <div className="h-36 bg-gray-800/80 rounded-2xl"></div>
             <div className="h-36 bg-gray-800/80 rounded-2xl"></div>
             <div className="h-36 bg-gray-800/80 rounded-2xl"></div>
          </div>
          <div className="h-48 bg-gray-800/80 rounded-2xl w-full"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full mt-10 bg-red-950/30 border border-red-900/50 rounded-3xl p-10 flex flex-col items-center justify-center text-center backdrop-blur-sm">
        <AlertTriangle className="w-12 h-12 text-red-500 mb-4 opacity-80" />
        <h3 className="text-xl font-medium text-red-200 mb-6">{error}</h3>
        <button 
          onClick={fetchInsights}
          className="px-8 py-3 bg-gray-800 border border-gray-700 hover:bg-gray-700 text-white font-medium rounded-xl transition-colors flex items-center"
        >
          <RefreshCw className="w-5 h-5 mr-3" />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="w-full mt-12 space-y-6">
      <div className="flex items-center gap-3 mb-4 px-2">
        <div className="p-2.5 bg-indigo-500/20 rounded-xl shrink-0 border border-indigo-500/20">
          <Sparkles className="w-6 h-6 text-indigo-400" />
        </div>
        <h2 className="text-3xl font-extrabold bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent tracking-tight">AI Mentor Insights</h2>
      </div>

      <div className="grid grid-cols-1 gap-6">
        
        {/* Summary & Skewness block */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-3xl p-8 lg:col-span-2 shadow-sm transition-all hover:bg-gray-800/50">
            <div className="flex items-center gap-3 mb-4">
              <FileText className="w-6 h-6 text-gray-400" />
              <h4 className="text-white font-bold text-xl tracking-tight">Executive Summary</h4>
            </div>
            <p className="text-gray-300 text-lg leading-relaxed">{insights.summary || 'Summary unavailable'}</p>
          </div>

          <div className="bg-gradient-to-br from-emerald-900/50 to-teal-900/20 border border-emerald-500/30 rounded-3xl p-8 shadow-sm flex flex-col justify-center relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
            <div className="flex items-center gap-3 mb-3 relative z-10">
              <Target className="w-6 h-6 text-emerald-400" />
              <h4 className="text-emerald-400 font-bold tracking-wide text-lg uppercase">Quick Win</h4>
            </div>
            <p className="text-emerald-50 leading-relaxed text-base md:text-lg relative z-10 font-medium">{insights.quick_win || 'Analyze the distributions.'}</p>
          </div>
        </div>

        {/* Data Distribution Notes */}
        <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-3xl p-8 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <Activity className="w-6 h-6 text-orange-400" />
              <h4 className="text-white font-bold text-xl tracking-tight">Data Distribution & Skew</h4>
            </div>
            <p className="text-gray-300 text-[15px] leading-relaxed mb-4">{insights.skewness_notes}</p>
            
            <div className="flex items-center gap-3 mt-6 pt-6 border-t border-gray-800/50">
              <span className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-lg ${insights.normalization_needed ? 'bg-orange-500/20 text-orange-400 border border-orange-500/20' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20'}`}>
                {insights.normalization_needed ? 'Normalization Recommended' : 'Normalization Unnecessary'}
              </span>
              <p className="text-gray-400 text-sm font-medium">{insights.normalization_reason}</p>
            </div>
        </div>

        {/* Recommended Models */}
        <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-3xl p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <Cpu className="w-6 h-6 text-blue-400" />
            <h4 className="text-white font-bold text-xl tracking-tight">Recommended ML Models</h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {insights.recommended_models && insights.recommended_models.length > 0 ? insights.recommended_models.map((model, idx) => (
              <div key={idx} className="bg-gray-800/40 border border-gray-700/50 rounded-2xl p-5 transition-transform hover:-translate-y-1 hover:bg-gray-800/60 shadow-sm hover:border-blue-500/30">
                <p className="font-extrabold text-blue-300 mb-2 text-lg">{model.name}</p>
                <p className="text-sm text-gray-400 leading-relaxed font-medium">{model.reason}</p>
              </div>
            )) : (
              <p className="text-gray-500 italic">No models recommended.</p>
            )}
          </div>
        </div>

        {/* Projects & Preprocessing */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-3xl p-8 shadow-sm transition-all hover:bg-gray-800/50">
            <div className="flex items-center gap-3 mb-6">
              <Lightbulb className="w-6 h-6 text-amber-400" />
              <h4 className="text-white font-bold text-xl tracking-tight">Project Ideas</h4>
            </div>
            <div className="space-y-6">
              {insights.project_ideas && insights.project_ideas.length > 0 ? insights.project_ideas.map((proj, idx) => (
                <div key={idx} className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold border border-amber-500/20 mt-1 shadow-inner">
                    {idx + 1}
                  </div>
                  <div>
                    <h5 className="font-bold text-white mb-1">{proj.title}</h5>
                    <p className="text-gray-400 text-[14px] leading-relaxed mb-3">{proj.description}</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                       <span className="text-[10px] px-2 py-1 rounded bg-gray-800 text-gray-300 border border-gray-700 font-mono">Target: {proj.target_column}</span>
                       <span className="text-[10px] px-2 py-1 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-medium">{proj.task_type}</span>
                       <span className={`text-[10px] px-2 py-1 rounded border font-medium ${proj.difficulty?.toLowerCase().includes('beginner') ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20' : 'bg-orange-500/10 text-orange-300 border-orange-500/20'}`}>{proj.difficulty}</span>
                    </div>
                  </div>
                </div>
              )) : (
                <p className="text-gray-500 italic">No project ideas provided.</p>
              )}
            </div>
          </div>

          <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-3xl p-8 shadow-sm transition-all hover:bg-gray-800/50">
            <div className="flex items-center gap-3 mb-6">
              <CheckSquare className="w-6 h-6 text-purple-400" />
              <h4 className="text-white font-bold text-xl tracking-tight">Preprocessing Steps</h4>
            </div>
            <div className="space-y-3">
              {insights.preprocessing_steps && insights.preprocessing_steps.length > 0 ? insights.preprocessing_steps.map((step, idx) => (
                <div key={idx} className="flex items-center gap-4 bg-gray-800/40 p-4 rounded-xl border border-gray-700/50 transition-colors hover:bg-gray-800">
                  <div className="w-2.5 h-2.5 rounded-full bg-purple-500 shrink-0 shadow-[0_0_8px_rgba(168,85,247,0.8)]"></div>
                  <p className="text-gray-300 text-[15px] font-medium tracking-wide">{step}</p>
                </div>
              )) : (
                <p className="text-gray-500 italic">No preprocessing steps provided.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIInsightsPanel;
