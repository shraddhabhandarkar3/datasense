import React from 'react';
import { Rows, Columns, FileWarning, Copy } from 'lucide-react';

const InsightCards = ({ shape, missingPercentages, duplicateCount }) => {
  if (!shape) return null;

  const missingColumnsCount = Object.keys(missingPercentages || {}).length;

  const cards = [
    {
      title: 'Total Rows',
      value: shape.rows.toLocaleString(),
      icon: Rows,
      color: 'text-blue-400',
      bg: 'bg-blue-500/10',
      border: 'border-blue-500/20'
    },
    {
      title: 'Total Columns',
      value: shape.columns.toLocaleString(),
      icon: Columns,
      color: 'text-indigo-400',
      bg: 'bg-indigo-500/10',
      border: 'border-indigo-500/20'
    },
    {
      title: 'Missing Data',
      value: `${missingColumnsCount} cols`,
      desc: missingColumnsCount > 0 ? 'Requires attention' : 'Perfectly clean',
      icon: FileWarning,
      color: missingColumnsCount > 0 ? 'text-amber-400' : 'text-emerald-400',
      bg: missingColumnsCount > 0 ? 'bg-amber-500/10' : 'bg-emerald-500/10',
      border: missingColumnsCount > 0 ? 'border-amber-500/20' : 'border-emerald-500/20'
    },
    {
      title: 'Duplicate Rows',
      value: duplicateCount?.toLocaleString() || '0',
      desc: duplicateCount > 0 ? 'Potential redundancy' : 'No exact duplicates',
      icon: Copy,
      color: duplicateCount > 0 ? 'text-orange-400' : 'text-gray-400',
      bg: duplicateCount > 0 ? 'bg-orange-500/10' : 'bg-gray-500/10',
      border: duplicateCount > 0 ? 'border-orange-500/20' : 'border-gray-700'
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div key={idx} className={`bg-gray-900/50 backdrop-blur-sm border rounded-2xl p-6 flex flex-col transition-all hover:bg-gray-800/50 ${card.border}`}>
            <div className="flex justify-between items-start mb-6">
              <h3 className="text-gray-400 font-medium text-sm tracking-wide">{card.title}</h3>
              <div className={`p-2.5 rounded-xl ${card.bg}`}>
                <Icon className={`w-5 h-5 ${card.color}`} />
              </div>
            </div>
            <div>
              <p className="text-3xl font-bold text-white tracking-tight">{card.value}</p>
              {card.desc && (
                <p className={`text-xs mt-2 font-medium ${card.desc === 'Perfectly clean' || card.desc === 'No exact duplicates' ? 'text-gray-500' : 'text-gray-400'}`}>
                  {card.desc}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default InsightCards;
