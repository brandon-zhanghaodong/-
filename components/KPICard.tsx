
import React, { useState } from 'react';
import { Edit2, Trash2, X, Check } from 'lucide-react';

interface KPICardProps {
  id: string;
  title: string;
  value: number;
  target: number;
  unit?: string;
  onUpdateValue: (newValue: number) => void;
  onUpdateTitle: (newTitle: string) => void;
  onDelete: () => void;
}

export const KPICard: React.FC<KPICardProps> = ({ 
  id, title, value, target, unit = '', 
  onUpdateValue, onUpdateTitle, onDelete 
}) => {
  const [isEditingValue, setIsEditingValue] = useState(false);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [tempValue, setTempValue] = useState(value);
  const [tempTitle, setTempTitle] = useState(title);

  const percentage = target === 0 ? 0 : Math.min(100, Math.max(0, (value / target) * 100));
  // Determine if higher is better based on context is hard, we assume usually higher is better
  // Except for things like "Management Rate". For now simple logic:
  const isPositive = value >= target; 

  const handleSaveValue = () => {
    onUpdateValue(Number(tempValue));
    setIsEditingValue(false);
  };

  const handleSaveTitle = () => {
    if (tempTitle.trim()) {
      onUpdateTitle(tempTitle);
    }
    setIsEditingTitle(false);
  };

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 p-5 rounded-xl shadow-lg hover:shadow-cyan-900/20 transition-all duration-300 group relative">
      
      {/* Delete Button (visible on hover) */}
      <button 
        onClick={(e) => { e.stopPropagation(); if(window.confirm('确认删除该指标吗?')) onDelete(); }}
        className="absolute top-2 right-2 text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity p-1 z-10"
        title="删除指标"
      >
        <Trash2 size={14} />
      </button>

      <div className="flex justify-between items-start mb-2 pr-6">
        {isEditingTitle ? (
          <div className="flex items-center gap-1 w-full">
            <input 
              type="text" 
              value={tempTitle}
              onChange={(e) => setTempTitle(e.target.value)}
              className="bg-slate-900 border border-slate-600 rounded px-1 py-0.5 text-slate-200 text-xs w-full focus:outline-none focus:border-cyan-500"
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && handleSaveTitle()}
            />
            <button onClick={handleSaveTitle} className="text-green-400 hover:text-green-300"><Check size={14} /></button>
            <button onClick={() => { setTempTitle(title); setIsEditingTitle(false); }} className="text-red-400 hover:text-red-300"><X size={14} /></button>
          </div>
        ) : (
          <h3 className="text-slate-400 text-sm font-medium uppercase tracking-wider flex items-center gap-2 group/title w-full">
            {title}
            <button 
              onClick={() => setIsEditingTitle(true)}
              className="text-slate-600 hover:text-cyan-400 opacity-0 group-hover/title:opacity-100 transition-opacity"
            >
              <Edit2 size={12} />
            </button>
          </h3>
        )}
      </div>

      <div className="flex items-center gap-2 mb-3 h-8">
        {isEditingValue ? (
          <div className="flex items-center gap-2">
            <input 
              type="number" 
              value={tempValue}
              onChange={(e) => setTempValue(Number(e.target.value))}
              className="w-24 bg-slate-900 border border-slate-600 rounded px-2 py-1 text-white text-sm focus:outline-none focus:border-cyan-500"
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && handleSaveValue()}
            />
            <button onClick={handleSaveValue} className="text-xs bg-cyan-600 px-2 py-1 text-white rounded hover:bg-cyan-500">OK</button>
          </div>
        ) : (
          <div className="flex items-baseline gap-1 group/value cursor-pointer" onClick={() => setIsEditingValue(true)}>
            <span className="text-3xl font-bold text-white hover:text-cyan-300 transition-colors">{value.toLocaleString()}</span>
            <span className="text-sm text-slate-400">{unit}</span>
            <Edit2 size={12} className="text-slate-600 opacity-0 group-hover/value:opacity-100 transition-opacity ml-1" />
          </div>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-xs text-slate-400">
          <span>目标: {target}</span>
          <span className={`${isPositive ? 'text-green-400' : 'text-orange-400'}`}>
            {percentage.toFixed(1)}%
          </span>
        </div>
        <div className="h-2 w-full bg-slate-700 rounded-full overflow-hidden">
          <div 
            className={`h-full rounded-full transition-all duration-1000 ease-out ${
              isPositive ? 'bg-gradient-to-r from-green-500 to-emerald-400' : 'bg-gradient-to-r from-orange-500 to-red-400'
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    </div>
  );
};
