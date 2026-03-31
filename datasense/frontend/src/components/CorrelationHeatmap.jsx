import React from 'react';

const CorrelationHeatmap = ({ correlations }) => {
  if (!correlations || correlations.length === 0) {
    return (
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 h-[350px] flex items-center justify-center">
        <p className="text-gray-400">Not enough numeric columns for correlation.</p>
      </div>
    );
  }

  // Extract unique features
  const features = new Set();
  correlations.forEach(c => {
    features.add(c.pair[0]);
    features.add(c.pair[1]);
  });
  const featureList = Array.from(features);
  const n = featureList.length;

  // Build matrix
  const matrix = Array(n).fill(null).map(() => Array(n).fill(null));
  
  // Diagonal is 1
  for(let i=0; i<n; i++) matrix[i][i] = 1.0;

  // Fill values
  correlations.forEach(c => {
    const i = featureList.indexOf(c.pair[0]);
    const j = featureList.indexOf(c.pair[1]);
    matrix[i][j] = c.correlation;
    matrix[j][i] = c.correlation; // symmetric
  });

  // Calculate color
  const getColor = (value) => {
    if (value === null) return '#1f2937'; // empty/gray
    
    if (value >= 0) {
      // White to Coral (#f43f5e)
      return `rgba(244, 63, 94, ${Math.abs(value)})`;
    } else {
      // White to Blue (#3b82f6)
      return `rgba(59, 130, 246, ${Math.abs(value)})`;
    }
  };

  const getTextColor = (value) => {
    if (value === null) return 'transparent';
    return Math.abs(value) > 0.4 ? '#ffffff' : '#9ca3af';
  };

  return (
    <div className="bg-gray-900/50 backdrop-blur border border-gray-800 rounded-2xl p-6 flex flex-col overflow-hidden transition-all hover:bg-gray-800/50">
      <h3 className="text-lg font-semibold text-white mb-2">Correlation Matrix</h3>
      <p className="text-xs text-gray-400 mb-6 font-medium tracking-wide uppercase">Blue = Negative &nbsp;•&nbsp; Coral = Positive</p>
      
      <div className="flex-1 w-full overflow-auto flex items-center justify-center min-h-[250px]">
        <div className="inline-block">
          {/* Header row */}
          <div className="flex">
            <div className="w-24 shrink-0"></div>
            {featureList.map(f => (
              <div key={f} className="w-14 h-8 flex items-center justify-center transform -rotate-45 translate-y-2 origin-left text-[11px] font-medium text-gray-400 whitespace-nowrap overflow-hidden">
                {f.length > 8 ? f.substring(0,6)+'..' : f}
              </div>
            ))}
          </div>
          
          {/* Matrix rows */}
          {featureList.map((rowFeature, i) => (
            <div key={rowFeature} className="flex items-center">
              <div className="w-24 shrink-0 text-right pr-4 text-[11px] font-medium text-gray-400 truncate" title={rowFeature}>
                {rowFeature}
              </div>
              {matrix[i].map((val, j) => (
                <div 
                  key={`${i}-${j}`} 
                  className="w-12 h-12 m-1 rounded-lg flex items-center justify-center text-[11px] font-bold cursor-default transition-all duration-300 hover:scale-[1.15] hover:z-10 relative group border border-white/5 shadow-inner"
                  style={{ backgroundColor: getColor(val), color: getTextColor(val) }}
                >
                  {val !== null ? val.toFixed(2) : ''}
                  <div className="absolute hidden group-hover:block bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-gray-800/95 backdrop-blur-sm text-white text-xs rounded-lg shadow-xl whitespace-nowrap z-50 ring-1 ring-gray-700">
                    <span className="text-gray-400">{rowFeature}</span> × <span className="text-gray-400">{featureList[j]}</span><br/>
                    <span className="font-bold text-sm tracking-wide">{(val || 0).toFixed(4)}</span>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CorrelationHeatmap;
