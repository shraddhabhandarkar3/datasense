import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const COLORS = ['#3f83f8', '#10b981', '#faca15', '#ef4444', '#8b5cf6', '#ec4899'];

const CategoryChart = ({ topCategoricalValues }) => {
  if (!topCategoricalValues || Object.keys(topCategoricalValues).length === 0) return null;

  const catCols = Object.keys(topCategoricalValues);
  const [selectedCol, setSelectedCol] = useState(catCols[0] || '');

  useEffect(() => {
    if (catCols.length > 0 && !catCols.includes(selectedCol)) {
      setSelectedCol(catCols[0]);
    }
  }, [topCategoricalValues, selectedCol, catCols]);

  const rawData = topCategoricalValues[selectedCol] || {};
  const data = Object.entries(rawData).map(([name, value]) => ({
    name: name === 'null' || name === '' ? '(Empty)' : name,
    value
  }));

  if (catCols.length === 0) {
    return (
      <div className="bg-gray-900/50 backdrop-blur border border-gray-800 rounded-2xl p-6 h-[360px] flex items-center justify-center">
        <p className="text-gray-400">No categorical data available.</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-900/50 backdrop-blur border border-gray-800 rounded-2xl p-6 h-[360px] flex flex-col transition-all hover:bg-gray-800/50">
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-lg font-semibold text-white">Top Categories</h3>
        <select
          value={selectedCol}
          onChange={(e) => setSelectedCol(e.target.value)}
          className="bg-gray-800 border border-gray-700 text-white text-sm rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 block p-2 outline-none font-medium cursor-pointer max-w-[150px]"
        >
          {catCols.map(col => (
             <option key={col} value={col}>{col.length > 15 ? col.substring(0, 15) + '...' : col}</option>
          ))}
        </select>
      </div>
      
      <div className="flex-1 w-full min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={70}
              outerRadius={100}
              paddingAngle={4}
              dataKey="value"
              stroke="none"
              cornerRadius={4}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip 
              contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', color: '#f3f4f6', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)' }}
              itemStyle={{ color: '#e5e7eb', fontWeight: 500 }}
              formatter={(value) => [value, 'Count']}
            />
            <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '13px', color: '#d1d5db' }}/>
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default CategoryChart;
