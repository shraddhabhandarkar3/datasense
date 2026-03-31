import React from 'react';

const DataPreview = ({ columns, dtypes, sample }) => {
  if (!sample || sample.length === 0) return null;

  const getTypeColor = (dtype) => {
    const t = dtype?.toLowerCase() || '';
    if (t.includes('int') || t.includes('float')) return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
    if (t.includes('datetime') || t.includes('date')) return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
    if (t.includes('bool')) return 'bg-green-500/10 text-green-400 border-green-500/20';
    return 'bg-gray-500/10 text-gray-400 border-gray-500/20'; // string/object
  };

  const getShorthandType = (dtype) => {
    const t = dtype?.toLowerCase() || '';
    if (t.includes('int') || t.includes('float')) return 'numeric';
    if (t.includes('datetime') || t.includes('date')) return 'date';
    if (t.includes('bool')) return 'boolean';
    return 'text';
  };

  return (
    <div className="w-full mt-10 bg-gray-900/50 rounded-2xl border border-gray-800 overflow-hidden shadow-sm backdrop-blur-sm">
      <div className="p-5 border-b border-gray-800 bg-gray-900/80">
        <h3 className="text-lg font-semibold text-white">Dataset Preview</h3>
        <p className="text-sm text-gray-400 mt-1">First 10 rows of the imported dataset</p>
      </div>
      
      <div className="overflow-x-auto max-h-[500px]">
        <table className="w-full text-sm text-left whitespace-nowrap">
          <thead className="text-xs text-gray-400 uppercase bg-gray-900 sticky top-0 z-10 shadow-sm">
            <tr>
              {columns.map((col, idx) => (
                <th key={idx} className="px-6 py-4 font-semibold tracking-wider border-b border-gray-800">
                  <div className="flex flex-col gap-2">
                    <span className="text-gray-200">{col}</span>
                    <span className={`text-[10px] px-2.5 py-0.5 rounded-full border w-max font-medium tracking-normal ${getTypeColor(dtypes[col])}`}>
                      {getShorthandType(dtypes[col])}
                    </span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800/50">
            {sample.map((row, rowIndex) => (
              <tr 
                key={rowIndex} 
                className={`hover:bg-gray-800/40 transition-colors ${
                  rowIndex % 2 === 0 ? 'bg-transparent' : 'bg-gray-800/10'
                }`}
              >
                {columns.map((col, colIndex) => {
                  let val = row[col];
                  if (val === null || val === undefined || val === "") val = "-";
                  return (
                    <td key={colIndex} className="px-6 py-3.5 text-gray-300 font-mono text-[13px]">
                      {String(val).length > 50 ? String(val).substring(0, 50) + '...' : String(val)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DataPreview;
