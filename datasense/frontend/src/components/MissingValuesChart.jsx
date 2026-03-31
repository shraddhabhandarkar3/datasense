import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { CheckCircle } from 'lucide-react';

const MissingValuesChart = ({ missingPercentages }) => {
  if (!missingPercentages) return null;

  const data = Object.entries(missingPercentages)
    .filter(([_, value]) => value > 0)
    .map(([column, value]) => ({
      name: column.length > 15 ? column.substring(0, 15) + '...' : column,
      fullName: column,
      percentage: Number(value.toFixed(2))
    }))
    .sort((a, b) => b.percentage - a.percentage);

  if (data.length === 0) {
    return (
      <div className="bg-gray-900/50 backdrop-blur border border-gray-800 rounded-2xl p-8 h-[360px] flex flex-col items-center justify-center transition-all hover:bg-gray-800/50">
        <div className="p-5 bg-emerald-500/10 rounded-full mb-5 ring-1 ring-emerald-500/30">
          <CheckCircle className="w-12 h-12 text-emerald-400" />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">Perfectly Clean</h3>
        <p className="text-gray-400 text-center max-w-[200px]">No missing values found in this dataset.</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-900/50 backdrop-blur border border-gray-800 rounded-2xl p-6 h-[360px] flex flex-col transition-all hover:bg-gray-800/50">
      <h3 className="text-lg font-semibold text-white mb-4">Missing Values (%)</h3>
      <div className="flex-1 w-full min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
          >
            <XAxis type="number" domain={[0, 100]} stroke="#4b5563" tick={{fill: '#9ca3af', fontSize: 12}} />
            <YAxis 
              dataKey="name" 
              type="category" 
              stroke="#4b5563" 
              tick={{fill: '#d1d5db', fontSize: 12, fontWeight: 500}} 
              width={100}
            />
            <Tooltip
              cursor={{fill: '#1f2937'}}
              contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', color: '#f3f4f6', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)' }}
              formatter={(value) => [`${value}%`, 'Missing']}
              labelFormatter={(label, payload) => payload?.[0]?.payload?.fullName || label}
            />
            <Bar dataKey="percentage" radius={[0, 6, 6, 0]} barSize={24}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.percentage > 50 ? '#ef4444' : entry.percentage > 20 ? '#f59e0b' : '#3b82f6'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default MissingValuesChart;
