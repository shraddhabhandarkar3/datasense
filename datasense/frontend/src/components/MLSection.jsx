import React, { useState, useEffect } from 'react';
import { getColumns, runML } from '../api';
import { Trophy, Target, Cpu, RefreshCw, BarChart3, Activity, Info, ChevronRight, Zap } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from 'recharts';

const MLSection = ({ file }) => {
  const [step, setStep] = useState(1); // 1: Setup, 2: Loading, 3: Results
  
  // Setup State
  const [columnsData, setColumnsData] = useState(null);
  const [selectedTarget, setSelectedTarget] = useState('');
  const [loadingCols, setLoadingCols] = useState(false);
  const [error, setError] = useState('');

  // Loading State
  const loadingMessages = [
    'Training LightGBM...',
    'Training XGBoost...',
    'Training Random Forest...',
    'Evaluating models...',
    'Almost done...'
  ];
  const [loadingMsgIdx, setLoadingMsgIdx] = useState(0);

  // Results State
  const [results, setResults] = useState(null);

  useEffect(() => {
    if (file) {
      fetchColumns();
    }
  }, [file]);

  useEffect(() => {
    let interval;
    if (step === 2) {
      interval = setInterval(() => {
        setLoadingMsgIdx((prev) => (prev + 1) % loadingMessages.length);
      }, 8000);
    }
    return () => clearInterval(interval);
  }, [step]);

  const fetchColumns = async () => {
    setLoadingCols(true);
    try {
      const data = await getColumns(file);
      setColumnsData(data);
      if (data.suggested_targets && data.suggested_targets.length > 0) {
        setSelectedTarget(data.suggested_targets[0]);
      } else if (data.columns.length > 0) {
        setSelectedTarget(data.columns[0]);
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoadingCols(false);
    }
  };

  const handleRunModels = async () => {
    if (!selectedTarget) return;
    setStep(2);
    setError('');
    setLoadingMsgIdx(0);
    
    try {
      const res = await runML(file, selectedTarget);
      setResults(res);
      setStep(3);
    } catch (e) {
      setError(e.message);
      setStep(1);
    }
  };

  const getTaskTypePrediction = (col) => {
    if (!columnsData || !columnsData.column_info[col]) return 'Unknown';
    const info = columnsData.column_info[col];
    if (info.unique_values < 20 || info.dtype.includes('object') || info.dtype.includes('string') || info.dtype.includes('bool')) {
      return 'Classification';
    }
    return 'Regression';
  };

  const getModelExplanation = (modelName) => {
    const m = modelName.toUpperCase();
    if (m.includes('LGBM')) return 'Gradient boosting model, excellent for tabular data.';
    if (m.includes('XGBOOST')) return 'Powerful gradient boosting, great for structured datasets.';
    if (m.includes('RF')) return 'Ensemble of decision trees, robust and reliable.';
    if (m.includes('EXTRA_TREE')) return 'Faster variant of Random Forest, good for noisy data.';
    if (m.includes('LRL')) return 'Simple and interpretable baseline mathematical model.';
    return 'Optimized machine learning model trained on your structured data.';
  };

  if (loadingCols) {
    return (
      <div className="w-full mt-10 bg-gray-900/50 border border-gray-800 rounded-3xl p-10 flex items-center justify-center">
        <RefreshCw className="w-6 h-6 text-indigo-500 animate-spin mr-3" />
        <p className="text-gray-400">Scanning dataset columns...</p>
      </div>
    );
  }

  if (!columnsData) return null;

  return (
    <div className="w-full bg-gray-900/80 backdrop-blur-md border border-gray-800 rounded-3xl p-8 lg:p-12 shadow-xl relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500"></div>
      <div className="absolute -top-32 -right-32 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl"></div>

      <div className="flex items-center gap-3 mb-2 relative z-10">
        <div className="p-2.5 bg-blue-500/20 rounded-xl shrink-0 border border-blue-500/20">
          <Target className="w-6 h-6 text-blue-400" />
        </div>
        <h2 className="text-3xl font-extrabold text-white tracking-tight">Find the Best Model for Your Dataset</h2>
      </div>
      <p className="text-gray-400 mb-10 text-lg max-w-2xl relative z-10">
        Select the column you want to predict. DataSense will automatically test multiple ML models and rank them by performance.
      </p>

      {error && (
        <div className="mb-8 p-5 bg-red-950/30 border border-red-900/50 rounded-2xl flex items-center text-red-200">
          <AlertTriangle className="w-6 h-6 mr-3 shrink-0 text-red-400" />
          <p>{error}</p>
        </div>
      )}

      {step === 1 && (
        <div className="bg-gray-800/30 border border-gray-700/50 rounded-2xl p-8 relative z-10 shadow-inner">
          <div className="flex flex-col md:flex-row gap-6 items-start md:items-end">
            <div className="flex-1 w-full">
              <label className="block text-sm font-semibold text-gray-300 mb-2 uppercase tracking-wider">Target Column</label>
              <div className="relative">
                <select
                  value={selectedTarget}
                  onChange={(e) => setSelectedTarget(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-600 text-white rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 block p-4 outline-none font-medium text-lg appearance-none cursor-pointer"
                >
                  {columnsData.columns.map(col => {
                    const isSuggested = columnsData.suggested_targets.includes(col);
                    return (
                      <option key={col} value={col}>
                        {col} {isSuggested ? ' (Suggested Target)' : ''}
                      </option>
                    )
                  })}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-400">
                  <ChevronRight className="w-5 h-5 rotate-90" />
                </div>
              </div>
            </div>
            
            <div className="flex flex-col">
              <label className="block text-sm font-semibold text-gray-500 mb-2 uppercase tracking-wider">Detected Task</label>
              <div className="px-5 py-4 bg-gray-900 border border-gray-700 rounded-xl flex items-center justify-center h-[60px]">
                {selectedTarget ? (
                  getTaskTypePrediction(selectedTarget) === 'Classification' 
                    ? <span className="text-emerald-400 font-bold tracking-wide flex items-center"><Activity className="w-4 h-4 mr-2" /> Classification</span>
                    : <span className="text-orange-400 font-bold tracking-wide flex items-center"><BarChart3 className="w-4 h-4 mr-2" /> Regression</span>
                ) : <span className="text-gray-500">None</span>}
              </div>
            </div>
            
            <button
              onClick={handleRunModels}
              disabled={!selectedTarget}
              className="h-[60px] px-8 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-blue-500/30 flex items-center justify-center shrink-0 w-full md:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Zap className="w-5 h-5 mr-2" />
              Run Model Comparison
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="bg-gray-800/30 border border-gray-700/50 rounded-2xl p-12 text-center relative z-10 flex flex-col items-center">
          <div className="w-20 h-20 mb-8 relative">
            <div className="absolute inset-0 border-4 border-blue-500/20 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-blue-500 rounded-full border-t-transparent animate-spin"></div>
            <Cpu className="absolute inset-0 m-auto w-8 h-8 text-blue-400 animate-pulse" />
          </div>
          <h3 className="text-2xl font-bold text-white mb-4">AutoML Engine Active</h3>
          <div className="h-8 flex items-center justify-center overflow-hidden">
             <p className="text-blue-300 text-lg font-medium animate-[slide-in-up_0.5s_ease-out]">{loadingMessages[loadingMsgIdx]}</p>
          </div>
          <div className="w-full max-w-md bg-gray-900 rounded-full h-2 mt-8 overflow-hidden relative">
             <div className="absolute top-0 left-0 h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full w-full animate-[shimmer_2s_infinite] -translate-x-full"></div>
          </div>
          <p className="text-gray-500 mt-4 text-sm uppercase tracking-widest">This process tests dozens of algorithmic geometries. It takes up to 45 seconds.</p>
        </div>
      )}

      {step === 3 && results && (
        <div className="animate-[fade-in_0.5s_ease-out]">
          <div className="flex flex-wrap items-center justify-end mb-4 gap-4">
            <span className="text-sm font-medium text-gray-400 bg-gray-800 px-3 py-1 rounded-lg border border-gray-700">Rows Used: <span className="text-gray-200">{results.dataset_info.rows_used.toLocaleString()}</span></span>
            <span className="text-sm font-medium text-gray-400 bg-gray-800 px-3 py-1 rounded-lg border border-gray-700">Metric: <span className="text-gray-200 uppercase">{results.metric}</span></span>
            <button onClick={() => setStep(1)} className="text-sm font-bold text-blue-400 hover:text-blue-300 bg-blue-500/10 px-4 py-1.5 rounded-lg border border-blue-500/20 transition-colors">Test Another Target</button>
          </div>

          <div className="bg-gray-900/50 border border-gray-800 rounded-3xl p-6 lg:p-8 mb-6 shadow-inner min-h-[400px] flex flex-col">
            <h3 className="text-lg font-bold text-white mb-6 tracking-tight">Performance Rankings</h3>
            <div className="flex-1 w-full min-h-0">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={results.models}
                  layout="vertical"
                  margin={{ top: 5, right: 30, left: 30, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" horizontal={false} opacity={0.5} />
                  <XAxis type="number" domain={results.metric === 'r2' ? ['auto', 'auto'] : [0, 1]} stroke="#4b5563" tick={{fill: '#9ca3af', fontSize: 12}} />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    stroke="#4b5563" 
                    tick={{fill: '#d1d5db', fontSize: 12, fontWeight: 600}} 
                    width={100}
                  />
                  <Tooltip
                    cursor={{fill: '#1f2937'}}
                    contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', color: '#f3f4f6', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)' }}
                    formatter={(value, name) => {
                      if (name === 'score') return [value.toFixed(4), results.metric.toUpperCase()];
                      return [value, name];
                    }}
                  />
                  <Bar dataKey="score" radius={[0, 6, 6, 0]} barSize={28}>
                    {results.models.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? '#3b82f6' : '#4b5563'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Winner Card */}
          <div className="bg-gradient-to-br from-blue-900/40 to-indigo-900/20 border border-blue-500/30 rounded-3xl p-8 flex flex-col md:flex-row gap-6 items-center shadow-lg relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
            
            <div className="w-20 h-20 bg-blue-500/20 rounded-full flex items-center justify-center shrink-0 border border-blue-500/40 shadow-[0_0_20px_rgba(59,130,246,0.3)]">
               <Trophy className="w-10 h-10 text-blue-400" />
            </div>
            
            <div className="flex-1 text-center md:text-left z-10">
              <p className="text-blue-400 font-bold tracking-widest text-sm uppercase mb-1">Champion Model</p>
              <h3 className="text-3xl font-black text-white mb-2">{results.best_model}</h3>
              <p className="text-gray-300 font-medium leading-relaxed max-w-xl">{getModelExplanation(results.best_model)}</p>
            </div>
            
            <div className="bg-gray-900/80 backdrop-blur border border-gray-700/50 rounded-2xl p-5 shrink-0 min-w-[200px] z-10 flex flex-col items-center">
              <p className="text-gray-400 font-semibold text-sm uppercase tracking-wider mb-2">{results.metric}</p>
              <p className="text-4xl font-black text-white">{results.best_score.toFixed(4)}</p>
              
              <div className="mt-3 pt-3 border-t border-gray-700/50 w-full flex justify-between items-center text-sm">
                <span className="text-gray-500 uppercase font-bold text-xs">{results.models[0].secondary_metric}</span>
                <span className="text-gray-300 font-mono">{results.models[0].secondary_score.toFixed(4)}</span>
              </div>
            </div>
          </div>

          <div className="mt-8 flex items-start gap-3 text-gray-500 text-sm px-4 bg-gray-900/30 p-4 rounded-xl border border-gray-800/50">
            <Info className="w-5 h-5 shrink-0 mt-0.5 text-blue-500/50" />
            <p>These results are based on default baseline parameters evaluated under a stringent 45-second time budget. Fine-tuning hyperparameters and executing rigorous nested cross-validation logic over a prolonged search will naturally yield tighter bounds and enhanced accuracy.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default MLSection;
