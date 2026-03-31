import React, { useState } from 'react';
import { uploadFile, getEDA, generateReport, downloadPDF } from './api';
import UploadZone from './components/UploadZone';
import DataPreview from './components/DataPreview';
import InsightCards from './components/InsightCards';
import MissingValuesChart from './components/MissingValuesChart';
import DistributionChart from './components/DistributionChart';
import CorrelationHeatmap from './components/CorrelationHeatmap';
import CategoryChart from './components/CategoryChart';
import AIInsightsPanel from './components/AIInsightsPanel';
import MLSection from './components/MLSection';
import { Download, LayoutDashboard, Database, Loader2 } from 'lucide-react';

function App() {
  const [file, setFile] = useState(null);
  const [previewData, setPreviewData] = useState(null);
  const [edaData, setEdaData] = useState(null);
  
  const [isEdaLoading, setIsEdaLoading] = useState(false);
  const [isReportGenerating, setIsReportGenerating] = useState(false);
  const [reportReady, setReportReady] = useState(false);

  const startAnalysisSequence = async (selectedFile) => {
    setFile(selectedFile);
    
    // 1. Upload & Preview
    try {
      const uploadRes = await uploadFile(selectedFile);
      setPreviewData(uploadRes);
    } catch (e) {
      alert("Error: " + e.message);
      return;
    }

    // 2. Trigger async full-report generation
    triggerFullReport(selectedFile);

    // 3. Immediately trigger EDA
    setIsEdaLoading(true);
    try {
      const edaRes = await getEDA(selectedFile);
      setEdaData(edaRes);
    } catch (e) {
      console.error(e);
      alert("Failed to run deep EDA analysis.");
    } finally {
      setIsEdaLoading(false);
    }
  };

  const triggerFullReport = async (f) => {
    setReportReady(false);
    setIsReportGenerating(true);
    try {
      await generateReport(f);
      // Arbitrary wait to ensure backend generated the file. In prod, we'd poll or use websockets.
      setTimeout(() => {
        setReportReady(true);
        setIsReportGenerating(false);
      }, 7000); 
    } catch (e) {
      console.error(e);
      setIsReportGenerating(false);
    }
  };

  const handleDownloadPDF = () => {
    downloadPDF();
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 font-sans selection:bg-blue-500/30 overflow-x-hidden">
      {/* Sticky Navbar */}
      <nav className="sticky top-0 z-50 bg-gray-950/80 backdrop-blur-xl border-b border-gray-800 shadow-sm px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2.5 rounded-xl shadow-lg shadow-blue-500/20 ring-1 ring-blue-500/50">
            <LayoutDashboard className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white">DataSense</h1>
        </div>
        
        {file && previewData && (
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 px-3.5 py-2 bg-gray-900 rounded-xl border border-gray-800 shadow-inner">
              <Database className="w-4 h-4 text-gray-400" />
              <span className="text-sm font-semibold text-gray-300 truncate max-w-[200px]">{file.name}</span>
            </div>
            <button
              onClick={handleDownloadPDF}
              disabled={isReportGenerating && !reportReady}
              className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center ${
                isReportGenerating && !reportReady
                  ? 'bg-gray-800/80 text-gray-500 cursor-not-allowed border border-gray-800'
                  : 'bg-white text-gray-900 border border-gray-200 hover:bg-gray-100 hover:scale-105 active:scale-95 shadow-[0_0_15px_rgba(255,255,255,0.15)] ring-1 ring-white/50'
              }`}
            >
              {isReportGenerating && !reportReady ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating PDF...</>
              ) : (
                <><Download className="w-4 h-4 mr-2" /> Download PDF Report</>
              )}
            </button>
          </div>
        )}
      </nav>

      <main className="max-w-7xl mx-auto px-4 md:px-8 py-12 pb-32">
        {/* Upload State */}
        {!previewData && (
          <div className="flex flex-col items-center justify-center pt-16">
            <div className="text-center mb-6 relative">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-500/10 blur-[100px] rounded-full point-events-none"></div>
              <h2 className="text-5xl md:text-7xl font-black text-white mb-6 tracking-tighter relative z-10 px-4">Sense Your Data<br/><span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">Instantly.</span></h2>
              <p className="text-lg text-gray-400 max-w-2xl mx-auto font-medium relative z-10">
                No code required. Drop your structured dataset here and let DataSense perform automated statistical analysis, generate interactive charts, and provide expert AI guidance.
              </p>
            </div>
            <UploadZone onAnalyze={startAnalysisSequence} />
          </div>
        )}

        {/* Results State */}
        {previewData && (
          <div className="space-y-8 animate-[fade-in_0.5s_ease-out_forwards]">
            
            <InsightCards 
              shape={previewData.shape} 
              missingPercentages={edaData?.missing_percentages || {}} 
              duplicateCount={edaData?.duplicate_row_count || 0} 
            />
            
            <DataPreview 
              columns={previewData.columns} 
              dtypes={previewData.dtypes} 
              sample={previewData.sample} 
            />

            {isEdaLoading ? (
              <div className="w-full mt-12 p-16 bg-gray-900/30 border border-gray-800 rounded-3xl flex flex-col items-center justify-center shadow-inner">
                <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-6" />
                <h3 className="text-2xl font-bold text-white mb-2 tracking-tight">Running Deep Statistical Analysis...</h3>
                <p className="text-sm font-medium text-gray-500 uppercase tracking-widest">Querying via DuckDB engine</p>
              </div>
            ) : edaData && (
              <div className="mt-12 animate-[slide-in-up_0.7s_ease-out_forwards]">
                <div className="flex items-center gap-3 mb-8 px-2">
                  <div className="p-2.5 bg-blue-500/20 rounded-xl shrink-0 border border-blue-500/20">
                    <Database className="w-6 h-6 text-blue-400" />
                  </div>
                  <h2 className="text-3xl font-extrabold text-white tracking-tight">Statistical Dashboard</h2>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <DistributionChart histograms={edaData.histograms} />
                  <MissingValuesChart missingPercentages={edaData.missing_percentages} />
                  <CategoryChart topCategoricalValues={edaData.top_categorical_values} />
                  <CorrelationHeatmap correlations={edaData.top_correlations} />
                </div>

                <div className="mt-16">
                  <AIInsightsPanel file={file} />
                </div>
                
                <div className="mt-16">
                  <MLSection file={file} />
                </div>
              </div>
            )}

          </div>
        )}
      </main>
      
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slide-in-up { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes shimmer { 100% { transform: translateX(100%); } }
      `}} />
    </div>
  );
}

export default App;
