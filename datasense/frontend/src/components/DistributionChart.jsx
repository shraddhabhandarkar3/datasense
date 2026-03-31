import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const DistributionChart = ({ histograms }) => {
  if (!histograms || Object.keys(histograms).length === 0) return null;

  const numericCols = Object.keys(histograms);
  const [selectedCol, setSelectedCol] = useState(numericCols[0] || '');

  useEffect(() => {
    if (numericCols.length > 0 && !numericCols.includes(selectedCol)) {
      setSelectedCol(numericCols[0]);
    }
  }, [histograms, selectedCol, numericCols]);

  const data = histograms[selectedCol] || [];

  if (numericCols.length === 0) {
    return (
      <div className="bg-gray-900/50 backdrop-blur border border-gray-800 rounded-2xl p-6 h-[360px] flex items-center justify-center">
        <p className="text-gray-400">No numeric distributions available.</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-900/50 backdrop-blur border border-gray-800 rounded-2xl p-6 h-[360px] flex flex-col transition-all hover:bg-gray-800/50">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-white">Numeric Flow</h3>
        <select
          value={selectedCol}
          onChange={(e) => setSelectedCol(e.target.value)}
          className="bg-gray-800 border border-gray-700 text-white text-sm rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 block p-2 outline-none font-medium cursor-pointer"
        >
          {numericCols.map(col => (
             <option key={col} value={col}>{col.length > 20 ? col.substring(0, 20) + '...' : col}</option>
          ))}
        </select>
      </div>
      
      <div className="flex-1 w-full min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 25 }}>
            <CartesianGrid strokeDasharray="4 4" stroke="#374151" vertical={false} opacity={0.5} />
            <XAxis 
              dataKey="range" 
              stroke="#4b5563" 
              tick={{fill: '#9ca3af', fontSize: 11}}
              angle={-35}
              textAnchor="end"
              height={50}
              tickMargin={10}
            />
            <YAxis stroke="#4b5563" tick={{fill: '#9ca3af', fontSize: 12}} />
            <Tooltip
              cursor={{fill: '#1f2937'}}
              contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', color: '#f3f4f6', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)' }}
              formatter={(value) => [value, 'Count']}
              labelFormatter={(label) => `Range: ${label}`}
            />
            <Bar dataKey="count" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default DistributionChart;
