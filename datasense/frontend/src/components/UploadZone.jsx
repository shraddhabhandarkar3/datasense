import React, { useState, useRef } from 'react';
import { UploadCloud, FileType, AlertCircle, Loader2 } from 'lucide-react';

const UploadZone = ({ onAnalyze }) => {
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const validExtensions = ['csv', 'xlsx', 'xls', 'json', 'xml'];

  const validateAndSetFile = (selectedFile) => {
    setError('');
    if (!selectedFile) return;

    const ext = selectedFile.name.split('.').pop().toLowerCase();
    if (!validExtensions.includes(ext)) {
      setError(`Unsupported file type: .${ext}. Please upload CSV, Excel, JSON, or XML.`);
      setFile(null);
      return;
    }
    setFile(selectedFile);
  };

  const onDragOver = (e) => {
    e.preventDefault();
    setIsDragActive(true);
  };

  const onDragLeave = () => {
    setIsDragActive(false);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setIsUploading(true);
    setError('');
    try {
      await onAnalyze(file);
    } catch (err) {
      setError(err.message || 'An error occurred during upload.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto mt-12">
      <div
        className={`relative border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-200 ${
          isDragActive ? 'border-blue-500 bg-blue-500/5' : 'border-gray-700 bg-gray-900/40 hover:bg-gray-800/40 hover:border-gray-600'
        } ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
      >
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept=".csv,.xlsx,.xls,.json,.xml"
          onChange={(e) => {
             if (e.target.files?.length) validateAndSetFile(e.target.files[0]);
          }}
        />

        {!file ? (
          <div className="flex flex-col items-center">
            <div className="p-4 bg-gray-800/50 rounded-full mb-5 ring-1 ring-gray-700">
              <UploadCloud className="w-10 h-10 text-blue-400" />
            </div>
            <h3 className="text-xl font-semibold mb-2 text-white">Upload your dataset</h3>
            <p className="text-gray-400 mb-8 max-w-sm">
              Drag and drop your file here, or click to browse. Supports CSV, Excel, JSON, and XML.
            </p>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-6 py-2.5 bg-gray-800 hover:bg-gray-700 text-white font-medium rounded-xl transition-colors border border-gray-700 shadow-sm"
            >
              Browse Files
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <div className="p-4 bg-blue-900/20 rounded-full mb-5 border border-blue-500/20">
              <FileType className="w-10 h-10 text-blue-400" />
            </div>
            <h3 className="text-xl font-semibold mb-2 text-white">{file.name}</h3>
            <p className="text-gray-400 mb-8 font-mono text-sm">
              {(file.size / 1024 / 1024).toFixed(2)} MB
            </p>
            <div className="flex gap-4">
              <button
                onClick={() => setFile(null)}
                disabled={isUploading}
                className="px-5 py-2.5 border border-gray-700 hover:bg-gray-800 text-gray-300 rounded-xl transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleAnalyze}
                disabled={isUploading}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-xl transition-all shadow-lg shadow-blue-500/20 flex items-center justify-center min-w-[160px]"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  'Analyze Dataset'
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-6 p-4 bg-red-950/50 border border-red-900/50 rounded-xl flex items-start text-red-200 shadow-sm">
          <AlertCircle className="w-5 h-5 mr-3 shrink-0 mt-0.5 text-red-400" />
          <p>{error}</p>
        </div>
      )}
    </div>
  );
};

export default UploadZone;
